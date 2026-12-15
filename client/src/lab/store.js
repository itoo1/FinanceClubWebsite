// Store del navegador para FC Lab: escucha al motor que corre en un Web Worker
// (mismo contrato de eventos que el flujo SSE original: snapshot, tick, bar, signal, trade).
import { useEffect, useSyncExternalStore } from "react";
const initial = {
    status: "connecting",
    meta: [],
    config: null,
    startedAt: null,
    px: {},
    spark: {},
    analytics: {},
    signals: [],
    stats: [],
    equity: [],
    risk: null,
    counters: null,
    lastTick: null,
    lag: null,
};
let state = initial;
const listeners = new Set();
const tickListeners = new Set();
const barListeners = new Set();
let worker = null;
let stopTimer = null;
let reqSeq = 0;
const pending = new Map();
const emit = () => listeners.forEach((l) => l());
const set = (patch) => {
    state = { ...state, ...patch };
    emit();
};
/** Precios reales para anclar el simulador: los pide al backend del Club (Railway) con un tope de 3,5 s. */
async function loadAnchors() {
    const API = import.meta.env.VITE_API_URL || "https://financeclubwebsite-production.up.railway.app";
    try {
        const ctrl = new AbortController();
        const to = setTimeout(() => ctrl.abort(), 3500);
        const r = await fetch(`${API}/api/lab/anchors`, { signal: ctrl.signal });
        clearTimeout(to);
        if (!r.ok)
            return {};
        return (await r.json()).anchors || {};
    }
    catch {
        return {};
    }
}
const handlers = {
    snapshot(s) {
        const px = {};
        for (const m of s.meta)
            px[m.sym] = { p: s.prices[m.sym], open: s.open[m.sym], tick: null, seq: 0 };
        set({
            status: "live",
            meta: s.meta,
            config: s.config,
            startedAt: s.startedAt,
            px,
            spark: s.spark,
            analytics: s.analytics,
            signals: s.signals,
            stats: s.stats,
            equity: s.equity,
            risk: s.risk,
            counters: s.counters,
            lastTick: s.t,
        });
    },
    tick(m) {
        const px = { ...state.px };
        for (const [sym, p] of Object.entries(m.p)) {
            const prev = px[sym];
            if (!prev)
                continue;
            const moved = prev.p !== p;
            px[sym] = { ...prev, p, tick: moved ? (p > prev.p ? "up" : "down") : prev.tick, seq: moved ? prev.seq + 1 : prev.seq };
        }
        tickListeners.forEach((l) => l(m));
        set({ px, lastTick: m.t, lag: Math.max(0, Date.now() - m.t), status: "live" });
    },
    bar(m) {
        const spark = { ...state.spark };
        for (const [sym, b] of Object.entries(m.bars))
            spark[sym] = [...(spark[sym] ?? []).slice(-89), b[4]];
        barListeners.forEach((l) => l(m));
        set({ spark, analytics: m.analytics, risk: m.risk, counters: m.counters });
    },
    signal(s) {
        set({ signals: [s, ...state.signals].slice(0, 400) });
    },
    trade(m) {
        set({
            signals: state.signals.map((s) => (s.id === m.signal.id ? m.signal : s)),
            stats: m.stats,
            equity: m.equity.length ? [...state.equity, ...m.equity].slice(-800) : state.equity,
        });
    },
};
function connect() {
    if (typeof window === "undefined")
        return;
    if (stopTimer) {
        clearTimeout(stopTimer);
        stopTimer = null;
    }
    if (worker)
        return;
    worker = new Worker(new URL("./engine/engine.worker.js", import.meta.url), { type: "module" });
    worker.onmessage = (e) => {
        const { event, data, id } = e.data || {};
        if (event === "bars") {
            const p = pending.get(id);
            if (p) {
                pending.delete(id);
                data ? p.resolve(data) : p.reject(new Error("bars"));
            }
            return;
        }
        handlers[event]?.(data);
    };
    worker.onerror = () => set({ status: "error" });
    const w = worker;
    loadAnchors().then((anchors) => w === worker && w.postMessage({ type: "start", anchors }));
}
/** Detiene el motor unos segundos después de que nadie lo esté mirando (ahorra batería al salir de la página). */
function scheduleStop() {
    if (stopTimer)
        clearTimeout(stopTimer);
    stopTimer = setTimeout(() => {
        if (listeners.size || !worker)
            return;
        worker.postMessage({ type: "stop" });
        worker = null;
        pending.clear();
        state = initial;
    }, 4000);
}
const subscribe = (l) => {
    listeners.add(l);
    connect();
    return () => {
        listeners.delete(l);
        if (!listeners.size)
            scheduleStop();
    };
};
export function useQuant() {
    return useSyncExternalStore(subscribe, () => state, () => initial);
}
/** Suscripción directa a cada tick (para la cinta de operaciones y la vela en formación). */
export function useTicks(fn) {
    useEffect(() => {
        tickListeners.add(fn);
        return () => {
            tickListeners.delete(fn);
        };
    }, [fn]);
}
export function useBars(fn) {
    useEffect(() => {
        barListeners.add(fn);
        return () => {
            barListeners.delete(fn);
        };
    }, [fn]);
}
/** Historia de barras + señales de un instrumento (pedida al worker). */
export function fetchBars(sym) {
    connect();
    return new Promise((resolve, reject) => {
        const id = ++reqSeq;
        pending.set(id, { resolve, reject });
        worker.postMessage({ type: "bars", id, sym });
        setTimeout(() => pending.has(id) && (pending.delete(id), reject(new Error("timeout"))), 8000);
    });
}
// ── Formato ──
export const fx = (n, d = 2) => n === undefined || !Number.isFinite(n) ? "—" : (Number(n.toFixed(d)) || 0).toLocaleString("es-CL", { minimumFractionDigits: d, maximumFractionDigits: d }).replace("-", "−");
export const fxs = (n, d = 2, suffix = "") => {
    const r = Number(n.toFixed(d));
    return `${r > 0 ? "+" : r < 0 ? "−" : ""}${fx(Math.abs(r), d)}${suffix}`;
};
export const clock = (t, s = true) => new Date(t).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", ...(s ? { second: "2-digit" } : {}), hourCycle: "h23", timeZone: "America/Santiago" });
export const liveR = (s, p) => p === undefined ? 0 : ((p - s.entry) * s.side) / (Math.abs(s.entry - s.initStop) || 1e-9);
