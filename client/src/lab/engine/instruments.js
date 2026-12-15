export const INSTRUMENTS = [
    { sym: "ES", name: "S&P 500", cls: "Índices", digits: 2, quote: "^GSPC", fallback: 6800, vol: 0.16, beta: 1 },
    { sym: "NQ", name: "Nasdaq 100", cls: "Índices", digits: 2, quote: "^NDX", fallback: 25000, vol: 0.2, beta: 1.2, follows: { sym: "ES", beta: 1.25 } },
    { sym: "EURUSD", name: "Euro / Dólar", cls: "FX", digits: 5, quote: "EURUSD=X", fallback: 1.08, vol: 0.07, beta: 0.1 },
    { sym: "GBPUSD", name: "Libra / Dólar", cls: "FX", digits: 5, quote: "GBPUSD=X", fallback: 1.27, vol: 0.08, beta: 0.1, follows: { sym: "EURUSD", beta: 0.9 } },
    { sym: "USDJPY", name: "Dólar / Yen", cls: "FX", digits: 3, quote: "JPY=X", fallback: 155, vol: 0.09, beta: 0.25 },
    { sym: "USDCLP", name: "Dólar / Peso chileno", cls: "FX", digits: 2, quote: "CLP=X", fallback: 950, vol: 0.11, beta: -0.35 },
    { sym: "XAUUSD", name: "Oro", cls: "Materias primas", digits: 2, quote: "GC=F", fallback: 3700, vol: 0.16, beta: 0.05 },
    { sym: "WTI", name: "Petróleo WTI", cls: "Materias primas", digits: 2, quote: "CL=F", fallback: 70, vol: 0.32, beta: 0.4 },
    { sym: "COPPER", name: "Cobre", cls: "Materias primas", digits: 4, quote: "HG=F", fallback: 5, vol: 0.22, beta: 0.5 },
    { sym: "BTCUSD", name: "Bitcoin", cls: "Cripto", digits: 1, quote: "BTC-USD", fallback: 90000, vol: 0.55, beta: 0.6 },
    { sym: "ETHUSD", name: "Ether", cls: "Cripto", digits: 2, quote: "ETH-USD", fallback: 3000, vol: 0.7, beta: 0.7, follows: { sym: "BTCUSD", beta: 1.2 } },
    { sym: "NVDA", name: "NVIDIA", cls: "Acciones", digits: 2, quote: "NVDA", fallback: 180, vol: 0.45, beta: 1.6 },
    { sym: "AAPL", name: "Apple", cls: "Acciones", digits: 2, quote: "AAPL", fallback: 230, vol: 0.26, beta: 1.1 },
    { sym: "MSFT", name: "Microsoft", cls: "Acciones", digits: 2, quote: "MSFT", fallback: 440, vol: 0.24, beta: 1 },
    { sym: "JPM", name: "JPMorgan", cls: "Acciones", digits: 2, quote: "JPM", fallback: 300, vol: 0.24, beta: 1.1 },
    { sym: "KO", name: "Coca-Cola", cls: "Acciones", digits: 2, quote: "KO", fallback: 70, vol: 0.15, beta: 0.5 },
    { sym: "PEP", name: "PepsiCo", cls: "Acciones", digits: 2, quote: "PEP", fallback: 150, vol: 0.16, beta: 0.5, follows: { sym: "KO", beta: 1 } },
    { sym: "SQM", name: "SQM", cls: "Acciones", digits: 2, quote: "SQM", fallback: 40, vol: 0.45, beta: 0.9 },
];
/** Spreads de arbitraje estadístico (precio = z-score del spread). */
export const SPREADS = [
    { sym: "KO/PEP", name: "Spread Coca-Cola / PepsiCo", legs: ["KO", "PEP"] },
    { sym: "ES/NQ", name: "Spread S&P 500 / Nasdaq 100", legs: ["ES", "NQ"] },
    { sym: "EUR/GBP", name: "Spread EURUSD / GBPUSD", legs: ["EURUSD", "GBPUSD"] },
];
