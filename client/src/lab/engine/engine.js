import { INSTRUMENTS, SPREADS } from "./instruments";
import { corr, mean, sd, Series } from "./series";
import { evaluate } from "./strategies";
import { STRATEGIES, } from "./types";
// ── Datos reales: barras de 5 minutos de Yahoo Finance, leídas cada ~60 s desde el backend del Club. ──
export const BAR_MIN = 5;
export const POLL_MS = 30000;
const MAX_HOLD = 40;
const COOLDOWN = 10;
const MIN_EV = 0.1;
export class Engine {
    startedAt = Date.now();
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
    /** Parámetros del spread congelados al abrir cada operación de pares. */
    frozen = new Map();
    counters = { candidates: 0, emitted: 0, filtered: 0, ticks: 0, bars: 0 };
    listeners = new Set();
    risk = { syms: [], corr: [], openRisk: 0, var95: 0, avgCorr: 0, byClass: [] };
    live = false;
    feedAt = 0;
    /**
     * Crea el motor desde el primer paquete de datos reales:
     * feed = { updatedAt, symbols: { "^GSPC": { price, prevClose, bars: [[tSeg, o, h, l, c, v], ...] }, ... } }
     * Las barras históricas se procesan como precalentamiento (las estrategias corren sobre ellas sin emitir eventos).
     */
    static fromFeed(feed) {
        const e = new Engine();
        for (const def of INSTRUMENTS) {
            const f = feed.symbols?.[def.quote];
            const p = Number(f?.price) > 0 ? Number(f.price) : null;
            e.insts.set(def.sym, { def, lnP: p ? Math.log(p) : 0, S: new Series(), cur: null, lastVol: 0, open: Number(f?.prevClose) || p || 0, lastT: 0, hasData: !!p });
            e.all.push({ sym: def.sym, name: def.name, cls: def.cls, digits: def.digits, quote: def.quote });
        }
        for (const s of SPREADS) {
            e.spreads.set(s.sym, { ...s, beta: 1, mu: 0, sigma: 1, halfLife: 99, raw: [], z: 0, S: new Series(true), cur: null, open: 0 });
            e.all.push({ sym: s.sym, name: s.name, cls: "Spreads", digits: 2, legs: s.legs });
        }
        e.ingest(feed);
        for (const s of e.spreads.values())
            s.open = s.S.n > 26 ? s.S.c[s.S.n - 27] : s.z;
        e.live = true;
        return e;
    }
    /** Incorpora un paquete de datos: cierra las barras nuevas (en orden de tiempo) y actualiza el último precio. */
    ingest(feed) {
        this.feedAt = feed.updatedAt || Date.now();
        const byT = new Map();
        for (const it of this.insts.values()) {
            const f = feed.symbols?.[it.def.quote];
            if (!f || !Array.isArray(f.bars) || !f.bars.length)
                continue;
            if (Number(f.prevClose) > 0)
                it.open = Number(f.prevClose);
            // La última barra de Yahoo es la que está en formación; las anteriores ya cerraron.
            const closed = f.bars.slice(0, -1);
            for (const b of closed) {
                const t = b[0] * 1000;
                if (t <= it.lastT)
                    continue;
                if (!byT.has(t))
                    byT.set(t, []);
                byT.get(t).push({ it, b });
            }
            const fb = f.bars[f.bars.length - 1];
            const p = Number(f.price) > 0 ? Number(f.price) : fb[4];
            it.forming = { t: fb[0] * 1000, o: fb[1], h: Math.max(fb[2], p), l: Math.min(fb[3], p), c: p, v: fb[5] || 0 };
            it.livePrice = p;
            it.hasData = true;
        }
        for (const t of [...byT.keys()].sort((a, b) => a - b))
            this.processBar(t, byT.get(t));
        // Precio vigente + barra en formación
        const ticks = { t: Date.now(), p: {}, v: {} };
        for (const it of this.insts.values()) {
            if (!it.livePrice)
                continue;
            it.lnP = Math.log(it.livePrice);
            it.cur = it.forming;
            it.lastVol = it.forming?.v ?? 0;
            ticks.p[it.def.sym] = Number(it.livePrice.toFixed(it.def.digits));
            ticks.v[it.def.sym] = it.lastVol;
        }
        for (const s of this.spreads.values()) {
            const A = this.insts.get(s.legs[0]);
            const B = this.insts.get(s.legs[1]);
            if (!A.hasData || !B.hasData)
                continue;
            s.z = s.sigma ? (A.lnP - s.beta * B.lnP - s.mu) / s.sigma : 0;
            const prev = s.S.n ? s.S.c[s.S.n - 1] : s.z;
            s.cur = { t: Date.now(), o: prev, h: Math.max(prev, s.z), l: Math.min(prev, s.z), c: s.z, v: 0 };
            ticks.p[s.sym] = Number(s.z.toFixed(3));
        }
        this.manage(ticks.t);
        this.counters.ticks++;
        this.emit("tick", ticks);
    }
    /** Cierre de una barra real: posiciones, indicadores, estrategias y riesgo, solo para los instrumentos que cotizaron. */
    processBar(t, list) {
        this.counters.bars++;
        const msg = { t, bars: {}, analytics: {}, risk: this.risk, counters: this.counters };
        const updated = new Set();
        for (const { it, b } of list) {
            const [, o, h, l, c, v] = b;
            it.lnP = Math.log(c);
            it.lastT = t;
            this.manageBar(it.def.sym, h, l, t);
            it.S.push(t, o, h, l, c, v || 0);
            updated.add(it.def.sym);
        }
        for (const s of this.spreads.values()) {
            if (!updated.has(s.legs[0]) || !updated.has(s.legs[1]))
                continue;
            const A = this.insts.get(s.legs[0]);
            const B = this.insts.get(s.legs[1]);
            const prev = s.S.n ? s.S.c[s.S.n - 1] : 0;
            s.z = s.sigma ? (A.lnP - s.beta * B.lnP - s.mu) / s.sigma : 0;
            s.S.push(t, prev, Math.max(prev, s.z), Math.min(prev, s.z), s.z, 1);
            this.refitSpread(s);
            updated.add(s.sym);
        }
        this.manage(t, updated);
        for (const sym of updated) {
            const m = this.all.find((x) => x.sym === sym);
            const x = this.insts.get(sym) ?? this.spreads.get(sym);
            const a = x.S.analytics();
            const sp = this.spreads.get(sym);
            if (sp) {
                a.halfLife = sp.halfLife;
                a.beta = sp.beta;
            }
            this.lastAnalytics[sym] = a;
            msg.analytics[sym] = a;
            msg.bars[sym] = x.S.row(x.S.n - 1, m.digits);
            if (x.S.n >= 60)
                for (const c of evaluate(x.S, a, sp ? { halfLife: sp.halfLife, beta: sp.beta } : undefined))
                    this.consider(sym, c, t);
        }
        // Salidas por tiempo y por regreso a la media (cuentan solo las barras del propio instrumento)
        for (const s of [...this.open]) {
            if (!updated.has(s.sym))
                continue;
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
        msg.analytics = { ...this.lastAnalytics };
        msg.risk = this.risk;
        this.emit("bar", msg);
    }
    /** Stop y objetivo contra el máximo y mínimo reales de la barra (si tocó ambos, cuenta el stop). */
    manageBar(sym, h, l, t) {
        for (const s of [...this.open]) {
            if (s.sym !== sym)
                continue;
            const risk = Math.abs(s.entry - s.initStop) || 1e-9;
            const fav = s.side > 0 ? h : l;
            const adv = s.side > 0 ? l : h;
            const rFav = ((fav - s.entry) * s.side) / risk;
            s.mfe = Math.max(s.mfe, rFav);
            s.mae = Math.min(s.mae, ((adv - s.entry) * s.side) / risk);
            if ((adv - s.stop) * s.side <= 0)
                this.exit(s, t, s.stop, s.stop === s.entry ? "be" : "sl");
            else if ((fav - s.target) * s.side >= 0)
                this.exit(s, t, s.target, "tp");
            else if (rFav >= 1 && s.stop === s.initStop) {
                s.stop = s.entry;
                this.emit("trade", { signal: s, stats: this.stats(), equity: [] });
            }
        }
    }
    stop() { }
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
    // ── Gestión de operaciones abiertas en cada tick ────────────────────────
    manage(t, only) {
        for (const s of [...this.open]) {
            if (only && (!only.has(s.sym) || this.insts.has(s.sym)))
                continue;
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
        const base = [...this.insts.values()].filter((i) => i.S.n > 5);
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
            config: { source: "Yahoo Finance", barMin: BAR_MIN, pollMs: POLL_MS, feedAt: this.feedAt },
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
