import type { Asset } from '../types/market';

export async function analyzeAssetWithGemini(
  asset: Asset,
  apiKey: string,
  model: string,
  cclValue?: number
): Promise<string> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error('Configurá tu API Key de Gemini en el ícono de Configuración para usar este análisis.');
  }

  const cleanModel = (model || 'gemini-2.5-flash').trim();
  const contextLines = [
    `Activo: ${asset.ticker} — ${asset.name}`,
    `Categoría: ${asset.category.toUpperCase()}`,
    `Precio de referencia: ${asset.currency} ${asset.price}`,
    `Variación diaria: ${asset.dailyChangePct}%`,
    asset.per ? `Ratio PER: ${asset.per}` : null,
    asset.marketCap ? `Capitalización: ${asset.marketCap}` : null,
    asset.sector ? `Sector: ${asset.sector}` : null,
    asset.cedearRatio ? `Ratio CEDEAR referencial: ${asset.cedearRatio}:1` : null,
    cclValue ? `Dólar CCL de referencia: ARS ${cclValue}` : null,
    asset.fundamentals?.revenue ? `Ingresos: ${asset.fundamentals.revenue}` : null,
    asset.fundamentals?.netMargin ? `Margen neto: ${asset.fundamentals.netMargin}` : null,
    asset.fundamentals?.roe ? `ROE: ${asset.fundamentals.roe}` : null,
    asset.fundamentals?.debtToEquity ? `Deuda/Patrimonio: ${asset.fundamentals.debtToEquity}` : null,
    `Origen del dato: ${asset.source}`,
  ]
    .filter(Boolean)
    .join('\n');

  const prompt = `Actuás como un tutor de educación financiera neutral en español (rioplatense/neutro claro).
Analizá de forma EXCLUSIVAMENTE EDUCATIVA el siguiente activo para ayudar a un estudiante a comprender qué mirar:

${contextLines}

Reglas obligatorias:
1. NO des recomendaciones de compra, venta ni mantenimiento.
2. NO predigas precios ni digas si está "barato" o "caro" como veredicto.
3. Estructurá la respuesta en español con estos 4 bloques breves y claros:
   - **Qué es y cómo suele generar valor**
   - **Puntos clave para observar en números y macro** (si es CEDEAR, incluí el doble efecto activo externo + dólar CCL; si es bono, incluí riesgo soberano y tasa/paridad)
   - **Riesgos principales a estudiar**
   - **Preguntas guía para investigar por cuenta propia**
4. Cerrá con una línea recordando que es un apoyo de estudio y no una señal ni veredicto financiero.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    cleanModel
  )}:generateContent?key=${encodeURIComponent(cleanKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 900,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      `Gemini API devolvió error (${res.status}). Verificá tu clave y el modelo configurado. ${errText.slice(0, 140)}`
    );
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!text) {
    throw new Error('La API de Gemini no devolvió texto de respuesta.');
  }
  return text;
}
