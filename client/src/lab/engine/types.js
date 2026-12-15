// Tipos compartidos entre el motor (servidor) y la terminal (cliente).
export const STRATEGIES = {
    TREND: { name: "Seguimiento de tendencia", short: "TREND", desc: "Cruce EMA 12/48 filtrado por eficiencia de Kaufman y variance ratio." },
    MREV: { name: "Reversión a la media", short: "MREV", desc: "Z-score de Bollinger extremo con RSI en régimen sin tendencia." },
    BRKO: { name: "Ruptura de volatilidad", short: "BRKO", desc: "Ruptura de Donchian 40 tras compresión de ATR, con volumen anómalo." },
    STAT: { name: "Arbitraje estadístico", short: "STAT", desc: "Pares cointegrados: z-score del spread con cobertura por MCO y vida media corta." },
};
