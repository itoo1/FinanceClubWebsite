const K12 = 2 / 13;
const K48 = 2 / 49;
const MAX = 720;
/** Barras de 5 minutos por año bursátil (252 días × 390 minutos / 5), para anualizar la volatilidad. */
export const BARS_PER_YEAR = (252 * 390) / 5; // barras de 5 minutos
export const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
export const sd = (a) => {
    if (a.length < 2)
        return 0;
    const m = mean(a);
    return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1));
};
export function corr(a, b) {
    const n = Math.min(a.length, b.length);
    if (n < 3)
        return 0;
    const ma = mean(a.slice(-n));
    const mb = mean(b.slice(-n));
    let sab = 0, saa = 0, sbb = 0;
    for (let i = 0; i < n; i++) {
        const x = a[a.length - n + i] - ma;
        const y = b[b.length - n + i] - mb;
        sab += x * y;
        saa += x * x;
        sbb += y * y;
    }
    return saa && sbb ? sab / Math.sqrt(saa * sbb) : 0;
}
/** Serie de barras con indicadores calculados de forma incremental al cierre de cada barra. */
export class Series {
    additive;
    t = [];
    o = [];
    h = [];
    l = [];
    c = [];
    v = [];
    e1 = [];
    e2 = [];
    bu = [];
    bl = [];
    z = [];
    rsi = [];
    atr = [];
    ag = 0;
    al = 0;
    /** Para spreads: los precios son z-scores y los retornos se miden en diferencias, no en logaritmos. */
    constructor(additive = false) {
        this.additive = additive;
    }
    get n() {
        return this.c.length;
    }
    push(t, o, h, l, c, v) {
        const n = this.n;
        const pc = n ? this.c[n - 1] : c;
        this.t.push(t);
        this.o.push(o);
        this.h.push(h);
        this.l.push(l);
        this.c.push(c);
        this.v.push(v);
        this.e1.push(n ? this.e1[n - 1] * (1 - K12) + c * K12 : c);
        this.e2.push(n ? this.e2[n - 1] * (1 - K48) + c * K48 : c);
        const w = this.c.slice(-20);
        const m = mean(w);
        const s = sd(w);
        this.bu.push(m + 2 * s);
        this.bl.push(m - 2 * s);
        this.z.push(s ? (c - m) / s : 0);
        const tr = n ? Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc)) : h - l;
        this.atr.push(n ? (this.atr[n - 1] * 13 + tr) / 14 : tr);
        const ch = c - pc;
        this.ag = n ? (this.ag * 13 + Math.max(ch, 0)) / 14 : 0;
        this.al = n ? (this.al * 13 + Math.max(-ch, 0)) / 14 : 0;
        this.rsi.push(this.al === 0 ? (this.ag === 0 ? 50 : 100) : 100 - 100 / (1 + this.ag / this.al));
        if (this.n > MAX)
            for (const k of ["t", "o", "h", "l", "c", "v", "e1", "e2", "bu", "bl", "z", "rsi", "atr"])
                this[k].splice(0, 120);
    }
    /** Retornos de barra (logarítmicos, o diferencias si la serie es aditiva). */
    returns(k) {
        const c = this.c.slice(-(k + 1));
        const out = [];
        for (let i = 1; i < c.length; i++)
            out.push(this.additive ? c[i] - c[i - 1] : Math.log(c[i] / c[i - 1]));
        return out;
    }
    row(i, digits) {
        const f = (x) => Number(x.toFixed(digits + 1));
        return [this.t[i], f(this.o[i]), f(this.h[i]), f(this.l[i]), f(this.c[i]), Math.round(this.v[i]), f(this.e1[i]), f(this.e2[i]), f(this.bu[i]), f(this.bl[i]), Number(this.z[i].toFixed(3)), Number(this.rsi[i].toFixed(1)), f(this.atr[i])];
    }
    analytics() {
        const n = this.n;
        const c = this.c;
        let er = 0;
        if (n > 21) {
            let path = 0;
            for (let i = n - 20; i < n; i++)
                path += Math.abs(c[i] - c[i - 1]);
            er = path ? Math.abs(c[n - 1] - c[n - 21]) / path : 0;
        }
        const r1 = this.returns(120);
        const r4 = [];
        for (let i = 3; i < r1.length; i++)
            r4.push(r1[i] + r1[i - 1] + r1[i - 2] + r1[i - 3]);
        const v1 = sd(r1) ** 2;
        const vr = v1 ? sd(r4) ** 2 / (4 * v1) : 1;
        const r40 = this.returns(40);
        const rv = this.additive ? sd(r40) : sd(r40) * Math.sqrt(BARS_PER_YEAR) * 100;
        const atr = this.atr[n - 1] ?? 0;
        const last = c[n - 1] ?? 0;
        // Percentil del ATR relativo al precio (para que el nivel del precio no sesgue la medida)
        const k = Math.min(200, n);
        const rel = (i) => (this.additive ? this.atr[i] : this.atr[i] / this.c[i]);
        const cur = n ? rel(n - 1) : 0;
        let below = 0;
        for (let i = n - k; i < n; i++)
            if (rel(i) <= cur)
                below++;
        const volPctile = k ? below / k : 0.5;
        const mom = n > 21 ? (this.additive ? last - c[n - 21] : (last / c[n - 21] - 1) * 100) : 0;
        const e1 = this.e1[n - 1] ?? last;
        const e2 = this.e2[n - 1] ?? last;
        const regime = volPctile > 0.88 ? "Alta volatilidad" : er > 0.33 ? (e1 > e2 ? "Tendencia ↑" : "Tendencia ↓") : "Rango";
        return {
            regime,
            z: this.z[n - 1] ?? 0,
            rsi: this.rsi[n - 1] ?? 50,
            er,
            vr,
            rv,
            atrPct: this.additive ? atr : last ? (atr / last) * 100 : 0,
            volPctile,
            mom,
        };
    }
}
