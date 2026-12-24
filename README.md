# Estudio Financiero — Terminal Educativa (PWA)

Aplicación web educativa en español, responsiva (computadora, tablet Android e iPhone) y en modo oscuro estilo terminal de estudio. Permite analizar activos, leer guías de estudio paso a paso y llevar notas personales **sin dar recomendaciones de compra ni venta**.

> **Aviso importante:** esta herramienta es solo para estudio y observación. No es un "oráculo" ni garantiza movimientos futuros. Los datos gratuitos pueden tener retrasos o límites. Operar dinero real en plataformas financieras requiere cumplir con las normas y la mayoría de edad (18 años).

## Qué incluye
- **Indicadores en vivo (barra superior):** Dólar MEP, Dólar CCL y Riesgo País con fecha/hora y etiqueta de origen (`API gratuita (en vivo)`, `JSON local`, `Manual` o `Datos de ejemplo`).
- **Actualización automática periódica:** configurable cada `30s`, `60s`, `5 min` o solo manual, con botón de pausa/reanudación.
- **Catálogo completo de mercado (BYMA / EE. UU.):** además de los activos destacados con ficha y fundamentales completos, podés alternar a **"Todos en vivo"** o buscar cualquier ticker disponible en `Data912.com` (cientos de CEDEARs de acciones/ETFs similares a los listados en Balanz, bonos argentinos y más de 2.800 acciones/ETFs de EE. UU.).
- **Calculadora de CEDEARs en ARS:** estimación según Dólar CCL y ratios editables guardados en el dispositivo.
- **Vista de detalle:** gráfico histórico de evolución, métricas fundamentales, composición sectorial/subyacente, guía de estudio en 3 pasos, accesos rápidos externos editables (TradingView, Google Finance, Yahoo! Finance, BYMAEDUCA, Mi Cede App, getquin, Investing.com, Renta Variable) y botón **"Analizar con IA"** (Gemini API opcional).
- **Contexto macro, bitácora y simulador de escenarios:** notas locales + gráfico de inflación mensual (ArgentinaDatos).
- **Automatización sin scraping frágil:** script `scripts/actualizar_datos.py` (`yfinance`, `pandas`, `requests`) y workflow `.github/workflows/actualizar.yml` para actualizar `public/data/datos_mercado.json`.

## Cómo ejecutarlo localmente
```bash
npm install
npm run dev
```

## Cómo instalarlo en tu tablet Android e iPhone
Una vez publicado en una URL HTTPS (por ejemplo, gratis en **GitHub Pages**, **Vercel** o **Netlify**):
- **Tablet Android (Chrome):** abrí la URL → menú `⋮` → **"Instalar aplicación"** o **"Agregar a pantalla principal"**.
- **iPhone (Safari):** abrí la URL → botón **Compartir** → **"Agregar a pantalla de inicio"**.

Para pasar tus notas, bitácora, ratios y escenarios entre tablet e iPhone, usá **Configuración → Exportar / Importar respaldo JSON** (las API Keys nunca se exportan por seguridad).

## Actualizar `datos_mercado.json` manualmente
```bash
pip install -r scripts/requirements.txt
python scripts/actualizar_datos.py
```

## Sobre Balanz y las APIs gratuitas
Balanz no ofrece una API pública abierta sin cuenta para leer cotizaciones ni listas de activos, y las APIs oficiales en tiempo real de BYMA son aranceladas. Por eso esta app combina fuentes públicas gratuitas y estables:
- `DolarApi.com` (MEP, CCL, Oficial, Blue)
- `ArgentinaDatos.com` (Riesgo País e inflación mensual)
- `Data912.com` (paneles educativos de CEDEARs, bonos y acciones/ETFs de EE. UU., más históricos OHLC)
- `Financial Modeling Prep` (opcional, con tu propia API Key gratuita)
- `Gemini API` (opcional, con tu propia API Key gratuita)
