"""Actualiza public/data/datos_mercado.json con precios de referencia y fecha/hora.

Uso manual:
    pip install -r scripts/requirements.txt
    python scripts/actualizar_datos.py

Nota: Script educativo sin scraping frágil. Utiliza APIs públicas (DolarApi y
ArgentinaDatos) más yfinance/pandas para series de referencia de EE. UU. y ETFs.
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd
import requests
import yfinance as yf

OUTPUT_PATH = Path(__file__).resolve().parents[1] / "public" / "data" / "datos_mercado.json"

USA_TICKERS = ["AAPL", "MSFT", "NVDA", "MELI", "KO", "GOOGL", "AMZN"]
ETF_TICKERS = ["SPY", "QQQ", "VOO", "GLD", "EWZ"]


def format_market_cap(raw: float | int | None) -> str | None:
    if not raw or raw <= 0:
        return None
    if raw >= 1e12:
        return f"${raw / 1e12:.2f}T"
    if raw >= 1e9:
        return f"${raw / 1e9:.1f}B"
    if raw >= 1e6:
        return f"${raw / 1e6:.0f}M"
    return f"${raw:,.0f}"


def fetch_indicators() -> dict:
    indicators: dict = {}
    try:
        r = requests.get("https://dolarapi.com/v1/dolares", timeout=10)
        r.raise_for_status()
        for item in r.json():
            casa = item.get("casa")
            if casa == "bolsa":
                indicators["mep"] = {
                    "buy": item.get("compra"),
                    "value": item.get("venta"),
                    "unit": "ARS",
                    "updatedAt": item.get("fechaActualizacion"),
                }
            elif casa == "contadoconliqui":
                indicators["ccl"] = {
                    "buy": item.get("compra"),
                    "value": item.get("venta"),
                    "unit": "ARS",
                    "updatedAt": item.get("fechaActualizacion"),
                }
            elif casa == "oficial":
                indicators["oficial"] = {
                    "buy": item.get("compra"),
                    "value": item.get("venta"),
                    "unit": "ARS",
                    "updatedAt": item.get("fechaActualizacion"),
                }
            elif casa == "blue":
                indicators["blue"] = {
                    "buy": item.get("compra"),
                    "value": item.get("venta"),
                    "unit": "ARS",
                    "updatedAt": item.get("fechaActualizacion"),
                }
    except Exception as exc:
        print(f"[aviso] No se pudo consultar DolarApi: {exc}")

    try:
        r = requests.get(
            "https://api.argentinadatos.com/v1/finanzas/indices/riesgo-pais/ultimo",
            timeout=10,
        )
        r.raise_for_status()
        rp = r.json()
        indicators["riesgoPais"] = {
            "value": float(rp["valor"]),
            "unit": "pts",
            "updatedAt": rp.get("fecha"),
        }
    except Exception as exc:
        print(f"[aviso] No se pudo consultar Riesgo País: {exc}")

    return indicators


def fetch_ticker_summary(ticker: str, category: str, now_iso: str) -> dict | None:
    try:
        tk = yf.Ticker(ticker)
        hist = tk.history(period="ytd", interval="1d", auto_adjust=True)
        if hist.empty or "Close" not in hist:
            return None

        closes = hist["Close"].dropna()
        if closes.empty:
            return None

        last_price = float(closes.iloc[-1])
        prev_price = float(closes.iloc[-2]) if len(closes) >= 2 else last_price
        first_ytd = float(closes.iloc[0])

        daily_pct = ((last_price - prev_price) / prev_price) * 100 if prev_price else 0.0
        ytd_pct = ((last_price - first_ytd) / first_ytd) * 100 if first_ytd else 0.0

        info = {}
        try:
            info = tk.info or {}
        except Exception:
            info = {}

        per = info.get("trailingPE")
        mcap = info.get("marketCap")

        return {
            "category": category,
            "ticker": ticker,
            "price": round(last_price, 2),
            "dailyChangePct": round(float(daily_pct), 2),
            "ytdPct": round(float(ytd_pct), 2),
            "per": round(float(per), 1) if isinstance(per, (int, float)) and pd.notna(per) else None,
            "marketCap": format_market_cap(mcap) if isinstance(mcap, (int, float)) else None,
            "marketCapRaw": float(mcap) if isinstance(mcap, (int, float)) else None,
            "updatedAt": now_iso,
        }
    except Exception as exc:
        print(f"[aviso] Error descargando {ticker}: {exc}")
        return None


def main() -> None:
    now_iso = datetime.now(timezone.utc).isoformat()
    indicators = fetch_indicators()

    assets: list[dict] = []
    for symbol in USA_TICKERS:
        row = fetch_ticker_summary(symbol, "usa", now_iso)
        if row:
            assets.append(row)

    for symbol in ETF_TICKERS:
        row = fetch_ticker_summary(symbol, "etfs", now_iso)
        if row:
            assets.append(row)

    payload = {
        "updatedAt": now_iso,
        "source": "Actualizado por scripts/actualizar_datos.py (DolarApi, ArgentinaDatos y yfinance)",
        "indicators": indicators,
        "assets": assets,
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Archivo actualizado: {OUTPUT_PATH} ({len(assets)} activos, {len(indicators)} indicadores)")


if __name__ == "__main__":
    main()
