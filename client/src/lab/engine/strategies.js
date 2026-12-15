import { mean } from "./series";
const f = (n, d = 2) => n.toLocaleString("es-CL", { minimumFractionDigits: d, maximumFractionDigits: d });
const sgn = (x) => (x >= 0 ? 1 : -1);
/** Evalúa las estrategias sobre la barra recién cerrada. */
export function evaluate(S, a, spread) {
    const n = S.n;
    if (n < 70)
        return [];
    const c = S.c[n - 1];
    const atr = S.atr[n - 1];
    const out = [];
    if (spread) {
        // ── STAT: reversión del spread cointegrado ──
        const z = c;
        if (Math.abs(z) > 2 && spread.halfLife < 45) {
            const side = sgn(-z);
            const stop = z + sgn(z) * 1.3;
            const x = (Math.abs(z) - 2) * 1.5 + (30 - spread.halfLife) / 40;
            out.push({
                strat: "STAT",
                side,
                entry: z,
                stop,
                target: 0,
                pModel: 0.58 + 0.12 * Math.tanh(x),
                rationale: `Spread a ${f(z)}σ de su media · cobertura β ${f(spread.beta, 3)} · vida media ${f(spread.halfLife, 1)} barras`,
            });
        }
        return out;
    }
    const volAvg = mean(S.v.slice(n - 21, n - 1));
    const volRatio = volAvg ? S.v[n - 1] / volAvg : 1;
    // ── TREND: cruce de medias con filtro de eficiencia ──
    const d1 = S.e1[n - 1] - S.e2[n - 1];
    const d0 = S.e1[n - 2] - S.e2[n - 2];
    if (Math.sign(d1) !== Math.sign(d0) && d1 !== 0 && a.er > 0.28) {
        const side = sgn(d1);
        const risk = 1.8 * atr;
        const rr = 2.2;
        const x = 2.2 * (a.er - 0.28) + 1.2 * (a.vr - 1) + 0.25 * Math.min(volRatio - 1, 1.5);
        out.push({
            strat: "TREND",
            side,
            entry: c,
            stop: c - side * risk,
            target: c + side * rr * risk,
            pModel: 0.37 + 0.16 * Math.tanh(1.6 * x),
            rationale: `Cruce EMA 12/48 ${side > 0 ? "alcista" : "bajista"} · eficiencia ${f(a.er)} · VR(4) ${f(a.vr)} · volumen ${f(volRatio, 1)}×`,
        });
    }
    // ── MREV: extremo estadístico en régimen sin tendencia ──
    const z = S.z[n - 1];
    const rsi = S.rsi[n - 1];
    if (a.er < 0.3 && Math.abs(z) > 2.1 && ((z < 0 && rsi < 30) || (z > 0 && rsi > 70))) {
        const side = sgn(-z);
        const stop = c - side * 1.3 * atr;
        const target = (S.bu[n - 1] + S.bl[n - 1]) / 2;
        if (Math.abs(target - c) / Math.abs(c - stop) >= 0.8) {
            const x = (Math.abs(z) - 2.1) * 1.2 + (0.3 - a.er) * 2 + (a.vr < 1 ? (1 - a.vr) * 2 : 0);
            out.push({
                strat: "MREV",
                side,
                entry: c,
                stop,
                target,
                pModel: 0.5 + 0.15 * Math.tanh(x),
                rationale: `Z-score ${f(z)} con RSI ${f(rsi, 0)} · eficiencia ${f(a.er)} (sin tendencia) · objetivo en la media de 20`,
            });
        }
    }
    // ── BRKO: ruptura tras compresión de volatilidad ──
    const hh = Math.max(...S.h.slice(n - 41, n - 1));
    const ll = Math.min(...S.l.slice(n - 41, n - 1));
    const comp = mean(S.atr.slice(n - 11, n - 1)) / mean(S.atr.slice(n - 61, n - 1));
    if (volRatio > 1.5 && comp < 0.92 && (c > hh || c < ll)) {
        const side = c > hh ? 1 : -1;
        const risk = 1.5 * atr;
        const x = volRatio - 1.5 + (0.92 - comp) * 3;
        out.push({
            strat: "BRKO",
            side,
            entry: c,
            stop: c - side * risk,
            target: c + side * 2 * risk,
            pModel: 0.36 + 0.14 * Math.tanh(x),
            rationale: `Ruptura del ${side > 0 ? "máximo" : "mínimo"} de 40 barras · ATR comprimido al ${f(comp * 100, 0)}% · volumen ${f(volRatio, 1)}×`,
        });
    }
    return out;
}
