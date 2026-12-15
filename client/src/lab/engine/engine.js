import { INSTRUMENTS, SPREADS } from "./instruments";
/** Prefijo de los símbolos sintéticos cuando se exponen como cotizaciones (ej. SIM.ES). */
export const SIM_PREFIX = "SIM.";
import { corr, mean, sd, Series } from "./series";
import { evaluate } from "./strategies";
import { STRATEGIES, } from "./types";
// ── Reloj: 1 segundo real = 1 minuto simulado (×60). Tick 500 ms, barra = 30 ticks = 15 s. ──
const TICK_MS = 500;
const BAR_TICKS = 30;
const ACCEL = 60;
const MIN_PER_YEAR = 252 * 390;
const SIG_TICK = (vol) => vol * Math.sqrt(TICK_MS / 1000 / MIN_PER_YEAR);
const WARM_BARS = 420;
const MAX_HOLD = 40;
const COOLDOWN = 10;
const MIN_EV = 0.1;
// PRNG mulberry32 + normal por Box-Muller
function rng(seed) {
    let a = seed >>> 0;
    const u = () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const g = () => Math.sqrt(-2 * Math.log(u() || 1e-12)) * Math.cos(2 * Math.PI * u());
    return { u, g };
}
export class Engine {
    startedAt = Date.now();
    R = rng(this.startedAt % 2147483647);
    insts = new Map();
    spreads = new Map();
    all = [];
    signals = [];
    open = [];
    closed = [];
    equity = [];
    cum = 0;
    seq = 0;
    lastSig = new Map();
    /** Cortacircuitos: barra hasta la que cada estrategia queda en pausa. */
    pausedUntil = new Map();
    /** Parámetros del spread congelados al abrir cada operación de pares (evita que el reajuste rodante "cierre" el trade). */
    frozen = new Map();
    counters = { candidates: 0, emitted: 0, filtered: 0, ticks: 0, bars: 0 };
    listeners = new Set();
    risk = { syms: [], corr: [], openRisk: 0, var95: 0, avgCorr: 0, byClass: [] };
    timer = null;
    live = false;
    /** Crea el motor. `anchors` = precios reales opcionales por símbolo de Yahoo ({ "^GSPC": 6800, ... }). */
    static create(anchors = {}) {
        const e = new Engine();
        for (const def of INSTRUMENTS) {
            const p = Number(anchors[def.quote]) > 0 ? Number(anchors[def.quote]) : def.fallback;
            e.insts.set(def.sym, { def, lnP: Math.log(p), lnP0: Math.log(p), lv: 0, regime: 0, anchor: Math.log(p), u: 0, S: new Series(), cur: null, lastVol: 0, open: p });
            e.all.push({ sym: def.sym, name: def.name, cls: def.cls, digits: def.digits });
        }
        for (const s of SPREADS) {
            e.spreads.set(s.sym, { ...s, beta: 1, mu: 0, sigma: 1, halfLife: 99, raw: [], z: 0, S: new Series(true), cur: null, open: 0 });
            e.all.push({ sym: s.sym, name: s.name, cls: "Spreads", digits: 2, legs: s.legs });
        }
        // Precalentamiento: 420 barras de historia (~1 h 45 min) con las estrategias corriendo
        const t0 = Date.now() - WARM_BARS * BAR_TICKS * TICK_MS;
        for (let i = 0; i < WARM_BARS * BAR_TICKS; i++)
            e.step(t0 + i * TICK_MS);
        for (const s of e.spreads.values())
            s.open = s.z;
        e.live = true;
        // Aquí se puede enganchar persistencia o notificaciones: e.subscribe((ev, data) => { ... })
        e.timer = setInterval(() => e.step(Date.now()), TICK_MS);
        return e;
    }
    stop() {
        if (this.timer)
            clearInterval(this.timer);
    }
    subscribe(l) {
        this.listeners.add(l);
        return () => this.listeners.delete(l);
    }
    emit(event, data) {
        if (!this.live)
            return;
        for (const l of this.listeners)
            l(event, data);
    }
    price(sym, tradeId) {
        const i = this.insts.get(sym);
        if (i)
            return Math.exp(i.lnP);
        const sp = this.spreads.get(sym);
        if (!sp)
            return 0;
        const fz = tradeId ? this.frozen.get(tradeId) : undefined;
        if (!fz)
            return sp.z;
        const A = this.insts.get(sp.legs[0]);
        const B = this.insts.get(sp.legs[1]);
        return (A.lnP - fz.beta * B.lnP - fz.mu) / fz.sigma;
    }
    digits(sym) {
        return this.insts.get(sym)?.def.digits ?? 3;
    }
    // ── Un paso del simulador ────────────────────────────────────────────────
    step(t) {
        const { u, g } = this.R;
        const eM = g();
        const sigM = SIG_TICK(0.16);
        const ticks = { t, p: {}, v: {} };
        for (const it of this.insts.values()) {
            const d = it.def;
            const base = SIG_TICK(d.vol);
            // Volatilidad estocástica (log-OU) → agrupamiento de volatilidad
            it.lv += -0.004 * it.lv + 0.022 * g();
            const m = Math.exp(it.lv);
            let r;
            if (d.follows) {
                const A = this.insts.get(d.follows.sym);
                it.u = it.u * (1 - 0.0022) + 0.32 * base * m * g();
                const target = it.lnP0 + d.follows.beta * (A.lnP - A.lnP0) + it.u;
                r = target - it.lnP;
            }
            else {
                // Régimen de Markov: tendencia alcista / bajista / rango con reversión OU
                if (u() < 0.0016) {
                    const x = u();
                    it.regime = x < 0.3 ? 1 : x < 0.6 ? -1 : 0;
                    it.anchor = it.lnP;
                }
                const drift = it.regime ? it.regime * 0.05 * base * m : -0.014 * (it.lnP - it.anchor);
                const mk = d.beta * sigM * eM * m;
                const idio = Math.sqrt(Math.max(base * base - (d.beta * sigM) ** 2, (0.35 * base) ** 2)) * m;
                const jump = u() < 0.0006 ? g() * 5 * base : 0;
                r = drift + mk + idio * g() + jump;
            }
            it.lnP += r;
            const p = Math.exp(it.lnP);
            const vol = Math.max(1, Math.round(120 * Math.exp(0.5 * g()) * (1 + (2.2 * Math.abs(r)) / base)));
            it.lastVol = vol;
            this.feed(it, t, p, vol);
            ticks.p[d.sym] = Number(p.toFixed(d.digits));
            ticks.v[d.sym] = vol;
        }
        for (const s of this.spreads.values()) {
            const A = this.insts.get(s.legs[0]);
            const B = this.insts.get(s.legs[1]);
            s.z = s.sigma ? (A.lnP - s.beta * B.lnP - s.mu) / s.sigma : 0;
            this.feed(s, t, s.z, 0);
            ticks.p[s.sym] = Number(s.z.toFixed(3));
        }
        this.manage(t);
        this.counters.ticks++;
        if (this.counters.ticks % BAR_TICKS === 0)
            this.closeBars(t);
        this.emit("tick", ticks);
    }
    feed(x, t, p, v) {
        if (!x.cur) {
            const o = x.S.n ? x.S.c[x.S.n - 1] : p;
            x.cur = { t, o, h: Math.max(o, p), l: Math.min(o, p), c: p, v };
        }
        else {
            x.cur.h = Math.max(x.cur.h, p);
            x.cur.l = Math.min(x.cur.l, p);
            x.cur.c = p;
            x.cur.v += v;
        }
    }
    // ── Gestión de operaciones abiertas en cada tick ────────────────────────
    manage(t) {
        for (const s of [...this.open]) {
            const p = this.price(s.sym, s.id);
            const risk = Math.abs(s.entry - s.initStop) || 1e-9;
            const r = ((p - s.entry) * s.side) / risk;
            s.mfe = Math.max(s.mfe, r);
            s.mae = Math.min(s.mae, r);
            if ((p - s.stop) * s.side <= 0)
                this.exit(s, t, s.stop, s.stop === s.entry ? "be" : "sl");
            else if ((p - s.target) * s.side >= 0)
                this.exit(s, t, s.target, "tp");
            else if (r >= 1 && s.stop === s.initStop) {
                s.stop = s.entry; // stop a break-even tras +1R
                this.emit("trade", { signal: s, stats: this.stats(), equity: [] });
            }
        }
    }
    exit(s, t, price, status) {
        const risk = Math.abs(s.entry - s.initStop) || 1e-9;
        s.status = status;
        s.exit = Number(price.toFixed(this.digits(s.sym)));
        s.exitT = t;
        s.r = Math.round((((price - s.entry) * s.side) / risk) * 100) / 100 || 0;
        this.open = this.open.filter((x) => x !== s);
        this.frozen.delete(s.id);
        this.closed.push(s);
        if (this.closed.length > 3000)
            this.closed.splice(0, 500);
        this.cum += s.r;
        // Cortacircuitos: si las últimas 12 operaciones promedian menos de −0,3 R, 60 barras de pausa
        const last = this.closed.filter((x) => x.strat === s.strat).slice(-12);
        if (last.length === 12 && mean(last.map((x) => x.r ?? 0)) < -0.3 && (this.pausedUntil.get(s.strat) ?? 0) <= this.counters.bars)
            this.pausedUntil.set(s.strat, this.counters.bars + 60);
        this.equity.push([t, Math.round(this.cum * 100) / 100]);
        if (this.equity.length > 1500)
            this.equity.splice(0, 300);
        this.emit("trade", { signal: s, stats: this.stats(), equity: this.equity.slice(-1) });
    }
    // ── Cierre de barra: indicadores, estrategias, riesgo ──────────────────
    closeBars(t) {
        this.counters.bars++;
        const msg = { t, bars: {}, analytics: {}, risk: this.risk, counters: this.counters };
        for (const it of this.insts.values()) {
            const b = it.cur;
            it.S.push(b.t, b.o, b.h, b.l, b.c, b.v);
            it.cur = null;
        }
        for (const s of this.spreads.values()) {
            const b = s.cur;
            s.S.push(b.t, b.o, b.h, b.l, b.c, 1);
            s.cur = null;
            this.refitSpread(s);
        }
        for (const m of this.all) {
            const x = this.insts.get(m.sym) ?? this.spreads.get(m.sym);
            const a = x.S.analytics();
            const sp = this.spreads.get(m.sym);
            if (sp) {
                a.halfLife = sp.halfLife;
                a.beta = sp.beta;
            }
            msg.analytics[m.sym] = a;
            msg.bars[m.sym] = x.S.row(x.S.n - 1, m.digits);
            for (const c of evaluate(x.S, a, sp ? { halfLife: sp.halfLife, beta: sp.beta } : undefined))
                this.consider(m.sym, c, t);
        }
        this.lastAnalytics = msg.analytics;
        // Salidas por tiempo y por regreso a la media
        for (const s of [...this.open]) {
            s.bars++;
            const x = this.insts.get(s.sym) ?? this.spreads.get(s.sym);
            const p = this.price(s.sym, s.id);
            if (s.bars >= MAX_HOLD)
                this.exit(s, t, p, "time");
            else if (s.strat === "MREV" && Math.sign(x.S.z[x.S.n - 1]) === s.side)
                this.exit(s, t, p, "mean");
        }
        if (this.counters.bars % 2 === 0)
            this.risk = this.computeRisk();
        msg.risk = this.risk;
        this.emit("bar", msg);
    }
    lastAnalytics = {};
    refitSpread(s) {
        const A = this.insts.get(s.legs[0]).S;
        const B = this.insts.get(s.legs[1]).S;
        const n = Math.min(A.n, B.n, 120);
        if (n < 30)
            return;
        const y = A.c.slice(-n).map(Math.log);
        const x = B.c.slice(-n).map(Math.log);
        const mx = mean(x);
        const my = mean(y);
        let cov = 0, vx = 0;
        for (let i = 0; i < n; i++) {
            cov += (x[i] - mx) * (y[i] - my);
            vx += (x[i] - mx) ** 2;
        }
        s.beta = vx ? cov / vx : 1;
        s.raw = y.map((yi, i) => yi - s.beta * x[i]);
        s.mu = mean(s.raw);
        s.sigma = sd(s.raw) || 1;
        // Vida media por AR(1): Δs = λ·s(t−1) + ε
        const lag = s.raw.slice(0, -1);
        const ds = s.raw.slice(1).map((v, i) => v - lag[i]);
        const ml = mean(lag);
        const md = mean(ds);
        let c2 = 0, v2 = 0;
        for (let i = 0; i < lag.length; i++) {
            c2 += (lag[i] - ml) * (ds[i] - md);
            v2 += (lag[i] - ml) ** 2;
        }
        const lambda = v2 ? c2 / v2 : 0;
        s.halfLife = lambda < 0 && lambda > -1 ? -Math.LN2 / Math.log(1 + lambda) : 99;
    }
    consider(sym, c, t) {
        this.counters.candidates++;
        const key = `${sym}:${c.strat}`;
        const last = this.lastSig.get(key) ?? -Infinity;
        if (this.counters.bars - last < COOLDOWN || this.open.some((s) => s.sym === sym && s.strat === c.strat))
            return;
        if ((this.pausedUntil.get(c.strat) ?? 0) > this.counters.bars) {
            this.counters.filtered++;
            return;
        }
        // Calibración en línea: mezcla el modelo con la tasa de acierto reciente de la estrategia
        const recent = this.closed.filter((s) => s.strat === c.strat).slice(-40);
        const emp = recent.length >= 10 ? recent.filter((s) => (s.r ?? 0) > 0).length / recent.length : c.pModel;
        const prob = 0.6 * c.pModel + 0.4 * emp;
        const rr = Math.abs(c.target - c.entry) / (Math.abs(c.entry - c.stop) || 1e-9);
        const ev = prob * rr - (1 - prob);
        if (ev < MIN_EV) {
            this.counters.filtered++;
            return;
        }
        this.counters.emitted++;
        this.lastSig.set(key, this.counters.bars);
        const d = this.digits(sym);
        const round = (x) => Number(x.toFixed(d));
        const sig = {
            id: `Q${String(++this.seq).padStart(5, "0")}`,
            t,
            sym,
            strat: c.strat,
            side: c.side,
            entry: round(c.entry),
            stop: round(c.stop),
            initStop: round(c.stop),
            target: round(c.target),
            rr: Math.round(rr * 100) / 100,
            prob: Math.round(prob * 1000) / 1000,
            ev: Math.round(ev * 100) / 100,
            kelly: Math.round(Math.max(0, Math.min(0.25, (prob - (1 - prob) / rr) / 2)) * 1000) / 1000,
            score: Math.round(Math.max(0, Math.min(99, 50 + ev * 45))),
            rationale: c.rationale,
            status: "open",
            mfe: 0,
            mae: 0,
            bars: 0,
        };
        this.signals.push(sig);
        if (this.signals.length > 1200)
            this.signals.splice(0, 200);
        this.open.push(sig);
        const sp = this.spreads.get(sym);
        if (sp)
            this.frozen.set(sig.id, { beta: sp.beta, mu: sp.mu, sigma: sp.sigma });
        this.emit("signal", sig);
    }
    stats() {
        return Object.keys(STRATEGIES).map((id) => {
            const tr = this.closed.filter((s) => s.strat === id);
            const rs = tr.map((s) => s.r ?? 0);
            const gw = rs.filter((r) => r > 0).reduce((a, b) => a + b, 0);
            const gl = -rs.filter((r) => r < 0).reduce((a, b) => a + b, 0);
            const wins = rs.filter((r) => r > 0).length;
            let acc = 0;
            const curve = rs.map((r) => (acc += r)).slice(-80);
            const s = sd(rs);
            return {
                id,
                name: STRATEGIES[id].name,
                n: rs.length,
                wins,
                winRate: rs.length ? wins / rs.length : 0,
                pf: gl ? gw / gl : gw ? 99 : 0,
                exp: mean(rs),
                cumR: rs.reduce((a, b) => a + b, 0),
                sharpe: s ? mean(rs) / s : 0,
                open: this.open.filter((x) => x.strat === id).length,
                curve: curve.map((v) => Math.round(v * 100) / 100),
                pausedFor: Math.max(0, (this.pausedUntil.get(id) ?? 0) - this.counters.bars),
            };
        });
    }
    computeRisk() {
        const base = [...this.insts.values()];
        const rets = base.map((i) => i.S.returns(60));
        const corrM = rets.map((a) => rets.map((b) => Math.round(corr(a, b) * 100) / 100));
        const idx = new Map(base.map((b, i) => [b.def.sym, i]));
        // VaR paramétrico de la cartera abierta en R, horizonte de 20 barras
        const pos = this.open.map((s) => {
            const x = this.insts.get(s.sym) ?? this.spreads.get(s.sym);
            const r = x.S.returns(40);
            const risk = Math.abs(s.entry - s.initStop) || 1e-9;
            const sigR = this.insts.has(s.sym) ? (sd(r) * this.price(s.sym)) / risk : sd(r) / risk;
            return { s, sigR, i: idx.get(s.sym) };
        });
        let varSum = 0;
        let cSum = 0, cN = 0;
        for (const a of pos)
            for (const b of pos) {
                const rho = a === b ? 1 : a.i !== undefined && b.i !== undefined ? corrM[a.i][b.i] : 0;
                varSum += a.s.side * b.s.side * a.sigR * b.sigR * rho;
                if (a !== b && a.i !== undefined && b.i !== undefined) {
                    cSum += rho * a.s.side * b.s.side;
                    cN++;
                }
            }
        const classes = ["Índices", "FX", "Materias primas", "Cripto", "Acciones", "Spreads"];
        const clsOf = (sym) => this.all.find((m) => m.sym === sym).cls;
        return {
            syms: base.map((b) => b.def.sym),
            corr: corrM,
            openRisk: Math.round(this.open.reduce((a, s) => a + Math.max(0, ((s.entry - s.stop) * s.side) / (Math.abs(s.entry - s.initStop) || 1)), 0) * 100) / 100,
            var95: Math.round(1.645 * Math.sqrt(Math.max(varSum, 0)) * Math.sqrt(20) * 100) / 100,
            avgCorr: cN ? Math.round((cSum / cN) * 100) / 100 : 0,
            byClass: classes.map((cls) => ({
                cls,
                long: this.open.filter((s) => s.side === 1 && clsOf(s.sym) === cls).length,
                short: this.open.filter((s) => s.side === -1 && clsOf(s.sym) === cls).length,
            })),
        };
    }
    snapshot() {
        const prices = {};
        const open = {};
        const spark = {};
        for (const m of this.all) {
            const x = this.insts.get(m.sym) ?? this.spreads.get(m.sym);
            prices[m.sym] = Number(this.price(m.sym).toFixed(m.digits + 1));
            open[m.sym] = this.insts.get(m.sym)?.open ?? x.open;
            spark[m.sym] = x.S.c.slice(-90).map((v) => Number(v.toFixed(m.digits + 1)));
        }
        return {
            t: Date.now(),
            startedAt: this.startedAt,
            config: { tickMs: TICK_MS, barMs: TICK_MS * BAR_TICKS, accel: ACCEL },
            meta: this.all,
            prices,
            open,
            spark,
            analytics: this.lastAnalytics,
            signals: this.signals.slice(-250).reverse(),
            stats: this.stats(),
            equity: this.equity.slice(-600),
            risk: this.risk,
            counters: this.counters,
        };
    }
    /** Cotización con la forma de `Quote` para los símbolos SIM.* (Monitor, fichas). */
    quote(sym) {
        const it = this.insts.get(sym);
        if (!it)
            return null;
        const price = Math.exp(it.lnP);
        const c = it.S.c;
        const prev = c.length > 26 ? c[c.length - 27] : it.open; // ≈ 1 día bursátil simulado
        return {
            symbol: SIM_PREFIX + sym,
            price: Number(price.toFixed(it.def.digits)),
            prevClose: prev,
            change: price - prev,
            changePct: ((price - prev) / prev) * 100,
            dayHigh: null,
            dayLow: null,
            currency: null,
            marketTime: Date.now(),
            marketState: "open",
        };
    }
    /** Serie de cierres para los gráficos de las fichas (n barras + el precio actual). */
    closes(sym, n) {
        const it = this.insts.get(sym);
        if (!it)
            return null;
        const S = it.S;
        const from = Math.max(0, S.n - n);
        const points = [];
        for (let i = from; i < S.n; i++)
            points.push([S.t[i], S.c[i]]);
        points.push([Date.now(), Math.exp(it.lnP)]);
        return { symbol: SIM_PREFIX + sym, points, prevClose: S.c[from] ?? null };
    }
    /** Barras cerradas de un instrumento + la barra en formación. */
    bars(sym, n = 360) {
        const x = this.insts.get(sym) ?? this.spreads.get(sym);
        if (!x)
            return null;
        const d = this.digits(sym);
        const from = Math.max(0, x.S.n - n);
        const rows = [];
        for (let i = from; i < x.S.n; i++)
            rows.push(x.S.row(i, this.spreads.has(sym) ? 3 : d));
        return { sym, bars: rows, forming: x.cur, signals: this.signals.filter((s) => s.sym === sym).slice(-60) };
    }
}
