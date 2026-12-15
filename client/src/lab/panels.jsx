import { useCallback, useMemo, useState } from "react";
import { clock, fx, fxs, liveR, useTicks } from "./store";
import { STRATEGIES } from "./engine/types";
import { IconChevron, IconSearch, Seg } from "./ui";
export const STATUS_LABEL = { open: "Abierta", tp: "Objetivo", sl: "Stop", be: "Break-even", time: "Tiempo", mean: "Media" };
const REGIME = {
    "Tendencia ↑": { g: "↗", t: "Tendencia alcista" },
    "Tendencia ↓": { g: "↘", t: "Tendencia bajista" },
    Rango: { g: "⇄", t: "Rango" },
    "Alta volatilidad": { g: "ϟ", t: "Alta volatilidad" },
};
export const CLASS_LABEL = { Índices: "Índices", FX: "Divisas", "Materias primas": "Materias primas", Cripto: "Cripto", Acciones: "Acciones", Spreads: "Spreads de pares" };
export const isSpread = (q, sym) => q.meta.find((m) => m.sym === sym)?.cls === "Spreads";
export const digitsOf = (q, sym) => (isSpread(q, sym) ? 2 : (q.meta.find((m) => m.sym === sym)?.digits ?? 2));
/** Referencia para la variación: cierre de hace 26 barras (≈ 1 día bursátil simulado). */
export function dayRef(q, sym) {
    const sp = q.spark[sym] ?? [];
    return sp.length > 26 ? sp[sp.length - 27] : (q.px[sym]?.open ?? 0);
}
export function change(q, sym) {
    const p = q.px[sym]?.p;
    const r = dayRef(q, sym);
    if (p === undefined)
        return 0;
    return isSpread(q, sym) ? p - r : r ? ((p - r) / r) * 100 : 0;
}
export const tone = (v) => (v > 0 ? "q-up" : v < 0 ? "q-down" : "q-muted");
function Spark({ data, w = 56, h = 16, up }) {
    if (data.length < 2)
        return <svg width={w} height={h}/>;
    const lo = Math.min(...data);
    const hi = Math.max(...data);
    const d = data.map((v, i) => `${i ? "L" : "M"}${((i / (data.length - 1)) * w).toFixed(1)},${(h - 1 - ((v - lo) / (hi - lo || 1)) * (h - 2)).toFixed(1)}`).join("");
    return (<svg width={w} height={h} aria-hidden="true" className="block">
      <path d={d} fill="none" stroke={up ? "#34d17a" : "#f06060"} strokeWidth="1.2" strokeLinejoin="round"/>
    </svg>);
}
// ── Monitor de mercado ────────────────────────────────────────────────
export function MonitorBody({ q, selected, onSelect }) {
    const [filter, setFilter] = useState("");
    const [closed, setClosed] = useState(new Set());
    const openBy = useMemo(() => {
        const m = new Map();
        for (const s of q.signals)
            if (s.status === "open" && !m.has(s.sym))
                m.set(s.sym, s);
        return m;
    }, [q.signals]);
    const f = filter.trim().toLowerCase();
    const meta = q.meta.filter((m) => !f || m.sym.toLowerCase().includes(f) || m.name.toLowerCase().includes(f));
    const classes = [...new Set(meta.map((m) => m.cls))];
    const adv = q.meta.filter((m) => change(q, m.sym) > 0).length;
    const toggle = (cls) => setClosed((c) => (c.has(cls) ? new Set([...c].filter((x) => x !== cls)) : new Set([...c, cls])));
    return (<>
      <div className="q-tool">
        <span className="q-faint">
          <IconSearch />
        </span>
        <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filtrar instrumentos" className="q-input w-40" aria-label="Filtrar instrumentos"/>
        <span className="ml-auto text-[11px] q-muted">
          <span className="q-up">▲ {adv}</span> <span className="q-down">▼ {q.meta.length - adv}</span> · Var. 1 día sim.
        </span>
      </div>
      <div className="q-scroll min-h-0 flex-1 overflow-auto">
        <table className="q-table">
          <thead>
            <tr>
              <th>Símbolo</th>
              <th>Nombre</th>
              <th className="text-right">Último</th>
              <th className="text-right">Var.</th>
              <th>Intradía</th>
              <th className="text-right">Motor</th>
            </tr>
          </thead>
          <tbody>
            {classes.map((cls) => {
            const open = !closed.has(cls);
            const rows = meta.filter((m) => m.cls === cls);
            return [
                <tr key={cls} className="q-group cursor-pointer" onClick={() => toggle(cls)}>
                  <td colSpan={6}>
                    <span className="inline-flex items-center gap-2">
                      <IconChevron open={open}/> {CLASS_LABEL[cls]}
                      <span className="font-normal normal-case tracking-normal q-faint">{rows.length}</span>
                    </span>
                  </td>
                </tr>,
                ...(open
                    ? rows.map((m) => {
                        const px = q.px[m.sym];
                        const chg = change(q, m.sym);
                        const sig = openBy.get(m.sym);
                        const a = q.analytics[m.sym];
                        const sp = m.cls === "Spreads";
                        return (<tr key={m.sym} aria-selected={selected === m.sym} onClick={() => onSelect(m.sym)} className="cursor-pointer">
                          <td className={`pl-5 font-medium ${tone(chg)}`}>{m.sym}</td>
                          <td className="max-w-[120px] truncate text-[#c3cbd9]">{m.name}</td>
                          <td className="text-right">
                            <span key={px?.seq} className={`rounded-[2px] px-1 ${px?.tick === "up" ? "q-fu" : px?.tick === "down" ? "q-fd" : ""}`}>
                              {px ? fx(px.p, sp ? 3 : m.digits) : "···"}
                            </span>
                          </td>
                          <td className={`text-right ${tone(chg)}`}>{sp ? fxs(chg, 2, "σ") : fxs(chg, 2, "%")}</td>
                          <td>
                            <Spark data={(q.spark[m.sym] ?? []).slice(-40)} up={chg >= 0}/>
                          </td>
                          <td className="text-right">
                            {sig ? (<span className="q-sig" title={`${STRATEGIES[sig.strat].name} · ${sig.side > 0 ? "compra" : "venta"}`}>
                                {sig.side > 0 ? "▲" : "▼"} {fxs(liveR(sig, px?.p), 1, "R")}
                              </span>) : (<span className="q-faint" title={a ? REGIME[a.regime]?.t : ""}>
                                {a ? REGIME[a.regime]?.g : ""}
                              </span>)}
                          </td>
                        </tr>);
                    })
                    : []),
            ];
        })}
          </tbody>
        </table>
      </div>
    </>);
}
// ── Cotización (franja de detalle) ─────────────────────────────────────
export function QuoteBody({ q, sym }) {
    const m = q.meta.find((x) => x.sym === sym);
    const px = q.px[sym];
    const a = q.analytics[sym];
    if (!m)
        return null;
    const sp = m.cls === "Spreads";
    const d = sp ? 3 : m.digits;
    const chg = change(q, sym);
    const day = (q.spark[sym] ?? []).slice(-27);
    const all = q.spark[sym] ?? [];
    const pairs = [
        ["Apertura", fx(day[0], d)],
        ["Máximo día", fx(day.length ? Math.max(...day) : undefined, d)],
        ["Mínimo día", fx(day.length ? Math.min(...day) : undefined, d)],
        ["Máx. 90 barras", fx(all.length ? Math.max(...all) : undefined, d)],
        ["Mín. 90 barras", fx(all.length ? Math.min(...all) : undefined, d)],
        ["Régimen", a ? (REGIME[a.regime]?.t ?? a.regime) : "—"],
        ["Z-score 20", a ? fxs(a.z, 2) : "—", a && Math.abs(a.z) > 2 ? "q-sig" : ""],
        ["RSI 14", a ? fx(a.rsi, 1) : "—", a && (a.rsi > 70 || a.rsi < 30) ? "q-sig" : ""],
        ["Eficiencia", a ? fx(a.er, 2) : "—"],
        ["VR(4)", a ? fx(a.vr, 2) : "—"],
        [sp ? "σ Δz" : "Vol. realizada", a ? (sp ? fx(a.rv, 3) : `${fx(a.rv, 1)}%`) : "—"],
        [sp ? "ATR z" : "ATR", a ? (sp ? fx(a.atrPct, 3) : `${fx(a.atrPct, 2)}%`) : "—"],
        ["Pctl. volatilidad", a ? `${Math.round(a.volPctile * 100)}` : "—"],
        [sp ? "Δz 20" : "Momentum 20", a ? (sp ? fxs(a.mom, 2) : fxs(a.mom, 2, "%")) : "—", a ? tone(a.mom) : ""],
        ...(sp ? [["β cobertura", fx(a?.beta, 3)], ["Vida media", `${fx(a?.halfLife, 1)} b`]] : []),
    ];
    return (<div className="q-scroll min-h-0 flex-1 overflow-auto">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-[var(--q-line)] px-3 py-2.5">
        <span className="text-[20px] font-semibold tracking-tight">{m.sym}</span>
        <span className="text-[11.5px] q-muted">
          {m.name} · {CLASS_LABEL[m.cls]}
        </span>
        <span className="ml-auto flex items-baseline gap-3">
          <span className={`text-[12px] ${tone(chg)}`}>{chg >= 0 ? "▲" : "▼"}</span>
          <span key={px?.seq} className={`rounded-[2px] px-1 text-[24px] font-medium tracking-tight ${tone(chg)} ${px?.tick === "up" ? "q-fu" : px?.tick === "down" ? "q-fd" : ""}`}>
            {px ? fx(px.p, d) : "···"}
          </span>
          <span className={`text-[18px] ${tone(chg)}`}>{sp ? fxs(chg, 2, "σ") : fxs(chg, 2, " %")}</span>
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-x-6 px-3 py-2 sm:grid-cols-3">
        {pairs.map(([k, v, c]) => (<div key={k} className="flex items-center justify-between border-b border-[#121c30] py-[3px]">
            <dt className="text-[11px] q-muted">{k}</dt>
            <dd className={`text-[12px] ${c ?? ""}`}>{v}</dd>
          </div>))}
      </dl>
    </div>);
}
// ── Ticket de señal ────────────────────────────────────────────────────
export function TicketBody({ q, sym }) {
    const list = q.signals.filter((s) => s.sym === sym);
    const s = list[0];
    const d = digitsOf(q, sym);
    if (!s)
        return <p className="p-4 text-[12px] q-muted">El motor aún no emite señales en {sym}.</p>;
    const open = s.status === "open";
    const r = open ? liveR(s, q.px[sym]?.p) : (s.r ?? 0);
    return (<div className="q-scroll min-h-0 flex-1 overflow-auto p-3">
      <div className="flex items-center gap-3">
        <span className={`rounded-[3px] px-2 py-0.5 text-[11px] font-semibold ${s.side > 0 ? "bg-[#34d17a]/15 q-up" : "bg-[#f06060]/15 q-down"}`}>{s.side > 0 ? "▲ COMPRA" : "▼ VENTA"}</span>
        <span className="font-medium q-sig">{STRATEGIES[s.strat].name}</span>
        <span className="ml-auto text-[11px] q-faint">
          {s.id} · {clock(s.t)}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-px overflow-hidden rounded-[3px] border border-[var(--q-line)] bg-[var(--q-line)]">
        {[
            ["Entrada", fx(s.entry, d), "q-sig"],
            [s.stop === s.entry ? "Stop (BE)" : "Stop", fx(s.stop, d), "q-down"],
            ["Objetivo", fx(s.target, d), "q-up"],
            [open ? "P&L vivo" : STATUS_LABEL[s.status], fxs(r, 2, " R"), tone(r)],
        ].map(([k, v, c]) => (<div key={k} className="bg-[var(--q-panel)] px-2.5 py-2">
            <p className="text-[10.5px] q-muted">{k}</p>
            <p className={`mt-0.5 text-[14px] font-medium ${c}`}>{v}</p>
          </div>))}
      </div>
      <div className="mt-3">
        <div className="flex justify-between text-[11px]">
          <span className="q-muted">Probabilidad calibrada</span>
          <span>{fx(s.prob * 100, 1)}%</span>
        </div>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-[#1a2742]">
          <div className="h-full rounded-full bg-[var(--q-sig)]" style={{ width: `${s.prob * 100}%` }}/>
        </div>
        <div className="mt-2 grid grid-cols-4 text-[11.5px]">
          <span>
            <span className="q-muted">B/R </span>
            {fx(s.rr, 2)}
          </span>
          <span>
            <span className="q-muted">E[R] </span>
            <span className={tone(s.ev)}>{fxs(s.ev, 2)}</span>
          </span>
          <span>
            <span className="q-muted">½ Kelly </span>
            {fx(s.kelly * 100, 1)}%
          </span>
          <span>
            <span className="q-muted">Score </span>
            {s.score}
          </span>
        </div>
      </div>
      <p className="mt-3 border-l-2 border-[var(--q-sig)] pl-3 text-[12px] leading-relaxed text-[#c9d1df]">{s.rationale}</p>
      {list.length > 1 && (<table className="q-table mt-3">
          <thead>
            <tr>
              <th>Hora</th>
              <th>Estrategia</th>
              <th>Lado</th>
              <th className="text-right">Estado</th>
              <th className="text-right">R</th>
            </tr>
          </thead>
          <tbody>
            {list.slice(1, 8).map((x) => {
                const rr = x.status === "open" ? liveR(x, q.px[sym]?.p) : (x.r ?? 0);
                return (<tr key={x.id}>
                  <td className="q-muted">{clock(x.t)}</td>
                  <td className="q-sig">{x.strat}</td>
                  <td className={x.side > 0 ? "q-up" : "q-down"}>{x.side > 0 ? "Compra" : "Venta"}</td>
                  <td className="text-right q-muted">{STATUS_LABEL[x.status]}</td>
                  <td className={`text-right ${tone(rr)}`}>{fxs(rr, 2)}</td>
                </tr>);
            })}
          </tbody>
        </table>)}
    </div>);
}
// ── Eventos del motor (formato monitor de noticias) ────────────────────
export function EventsBody({ q, onSelect }) {
    const [kind, setKind] = useState("all");
    const now = q.lastTick ?? 0;
    const events = useMemo(() => {
        const ev = q.signals.flatMap((s) => [{ t: s.t, k: "open", s }, ...(s.status !== "open" && s.exitT ? [{ t: s.exitT, k: "exit", s }] : [])]);
        return ev.sort((a, b) => b.t - a.t).slice(0, 120);
    }, [q.signals]);
    const rows = events.filter((e) => kind === "all" || e.k === kind);
    return (<>
      <div className="q-tool">
        <Seg value={kind} onChange={setKind} options={[
            ["all", "Todos"],
            ["open", "Aperturas"],
            ["exit", "Cierres"],
        ]}/>
        <span className="ml-auto flex items-center gap-1.5 text-[11px] q-muted">
          <span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--q-up)]"/> Flujo en tiempo real
        </span>
      </div>
      <div className="q-scroll min-h-0 flex-1 overflow-auto">
        {rows.map((e) => {
            const s = e.s;
            const d = digitsOf(q, s.sym);
            const fresh = now - e.t < 9000;
            return (<button key={`${s.id}-${e.k}`} onClick={() => onSelect(s.sym)} className={`grid w-full grid-cols-[60px_56px_minmax(0,1fr)] gap-2 border-b border-[#131d32] px-2.5 py-[7px] text-left hover:bg-[var(--q-hover)] ${fresh ? "q-new" : ""}`}>
              <span className="text-[11px] q-muted">{clock(e.t)}</span>
              <span className="text-[11px] q-accent">{s.id}</span>
              <span className="min-w-0">
                <span className="block truncate text-[12px] font-medium text-white">
                  {e.k === "open" ? (<>
                      <span className={s.side > 0 ? "q-up" : "q-down"}>{s.side > 0 ? "▲ Compra" : "▼ Venta"}</span> {s.sym} · {STRATEGIES[s.strat].name}
                    </>) : (<>
                      Cierre {s.sym} por {STATUS_LABEL[s.status].toLowerCase()} · <span className={tone(s.r ?? 0)}>{fxs(s.r ?? 0, 2, " R")}</span>
                    </>)}
                </span>
                <span className="mt-0.5 block truncate text-[11px] q-muted">
                  {e.k === "open"
                    ? `Entrada ${fx(s.entry, d)} · stop ${fx(s.initStop, d)} · objetivo ${fx(s.target, d)} · P ${fx(s.prob * 100, 0)}% · E[R] ${fxs(s.ev, 2)} — ${s.rationale}`
                    : `${fx(s.entry, d)} → ${fx(s.exit, d)} · ${s.bars} barras · máx. a favor ${fxs(s.mfe, 1)} R · en contra ${fxs(s.mae, 1)} R`}
                </span>
              </span>
            </button>);
        })}
      </div>
    </>);
}
// ── Libro (sintético) + operaciones ────────────────────────────────────
export function DepthBody({ q, sym }) {
    const px = q.px[sym];
    const a = q.analytics[sym];
    const sp = isSpread(q, sym);
    const d = sp ? 3 : (q.meta.find((m) => m.sym === sym)?.digits ?? 2);
    const [prints, setPrints] = useState([]);
    const last = useMemo(() => ({ p: 0 }), []);
    useTicks(useCallback((msg) => {
        const p = msg.p[sym];
        if (p === undefined)
            return;
        const side = p >= last.p ? 1 : -1;
        last.p = p;
        setPrints((x) => [{ sym, t: msg.t, p, s: msg.v[sym] ?? 0, side }, ...x.filter((y) => y.sym === sym)].slice(0, 60));
    }, [sym, last]));
    if (!px)
        return null;
    const tick = sp ? 0.005 : 10 ** -d;
    const spread = Math.max(tick, sp ? 0.01 : px.p * ((a?.atrPct ?? 0.2) / 100) * 0.05);
    const hash = (k) => {
        const x = Math.sin(k * 12.9898 + px.seq * 78.233 + sym.length) * 43758.5453;
        return x - Math.floor(x);
    };
    const L = Array.from({ length: 10 }, (_, k) => k);
    const asks = L.map((k) => ({ p: px.p + spread / 2 + k * spread * 0.6, s: Math.round(40 + 260 * hash(k + 1) * (1 + k * 0.25)) }));
    const bids = L.map((k) => ({ p: px.p - spread / 2 - k * spread * 0.6, s: Math.round(40 + 260 * hash(k + 50) * (1 + k * 0.25)) }));
    const maxS = Math.max(...asks.map((x) => x.s), ...bids.map((x) => x.s));
    const bv = bids.slice(0, 5).reduce((s, x) => s + x.s, 0);
    const av = asks.slice(0, 5).reduce((s, x) => s + x.s, 0);
    const imb = (bv - av) / (bv + av);
    const shown = prints.filter((x) => x.sym === sym);
    return (<div className="grid min-h-0 flex-1 grid-cols-2">
      <div className="flex min-h-0 flex-col border-r border-[var(--q-line)]">
        <div className="q-tool justify-between text-[11px]">
          <span className="q-muted">Profundidad</span>
          <span>
            <span className="q-muted">Desbalance </span>
            <span className={tone(imb)}>{fxs(imb * 100, 0, "%")}</span>
          </span>
        </div>
        <div className="q-scroll min-h-0 flex-1 overflow-auto text-[11.5px]">
          {[...asks].reverse().map((x, i) => (<Level key={`a${i}`} p={fx(x.p, d)} s={x.s} w={x.s / maxS} side="ask"/>))}
          <div className="flex justify-between border-y border-[var(--q-line)] bg-[var(--q-head)] px-2.5 py-1 text-[11px]">
            <span className="q-muted">Spread</span>
            <span>{fx(spread, d)}</span>
          </div>
          {bids.map((x, i) => (<Level key={`b${i}`} p={fx(x.p, d)} s={x.s} w={x.s / maxS} side="bid"/>))}
        </div>
      </div>
      <div className="flex min-h-0 flex-col">
        <div className="q-tool text-[11px] q-muted">Operaciones</div>
        <div className="q-scroll min-h-0 flex-1 overflow-auto text-[11.5px]">
          {shown.map((x, i) => (<div key={`${x.t}-${i}`} className={`flex justify-between px-2.5 py-[2px] ${i === 0 ? (x.side > 0 ? "q-fu" : "q-fd") : ""}`}>
              <span className="q-faint">{clock(x.t)}</span>
              <span className={x.side > 0 ? "q-up" : "q-down"}>{fx(x.p, d)}</span>
              <span className="q-muted">{x.s}</span>
            </div>))}
        </div>
      </div>
    </div>);
}
function Level({ p, s, w, side }) {
    return (<div className="relative flex justify-between px-2.5 py-[2px]">
      <span className={`absolute inset-y-[1px] right-0 ${side === "bid" ? "bg-[#34d17a]/12" : "bg-[#f06060]/12"}`} style={{ width: `${w * 100}%` }}/>
      <span className={`relative ${side === "bid" ? "q-up" : "q-down"}`}>{p}</span>
      <span className="relative q-muted">{s}</span>
    </div>);
}
// ── Blotter ───────────────────────────────────────────────────────────
export function BlotterBody({ q, onSelect }) {
    const [filter, setFilter] = useState("all");
    const [strat, setStrat] = useState("ALL");
    const rows = q.signals.filter((s) => (filter === "all" ? true : filter === "open" ? s.status === "open" : s.status !== "open") && (strat === "ALL" || s.strat === strat)).slice(0, 150);
    const now = q.lastTick ?? 0;
    return (<>
      <div className="q-tool">
        <Seg value={filter} onChange={setFilter} options={[
            ["all", "Todas"],
            ["open", "Abiertas"],
            ["closed", "Cerradas"],
        ]}/>
        <span className="ml-auto"/>
        <Seg value={strat} onChange={setStrat} options={[["ALL", "Todas"], ...Object.keys(STRATEGIES).map((k) => [k, k])]}/>
      </div>
      <div className="q-scroll min-h-0 flex-1 overflow-auto">
        <table className="q-table min-w-[880px]">
          <thead>
            <tr>
              {["Hora", "ID", "Estrategia", "Símbolo", "Lado", "Entrada", "Stop", "Objetivo", "B/R", "P", "E[R]", "Estado", "R"].map((h, i) => (<th key={h} className={i >= 5 ? "text-right" : ""}>
                  {h}
                </th>))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => {
            const d = digitsOf(q, s.sym);
            const open = s.status === "open";
            const r = open ? liveR(s, q.px[s.sym]?.p) : (s.r ?? 0);
            const fresh = now - s.t < 9000 || (s.exitT !== undefined && now - s.exitT < 6000);
            return (<tr key={s.id} onClick={() => onSelect(s.sym)} className={`cursor-pointer ${fresh ? "q-new" : ""}`}>
                  <td className="q-muted">{clock(s.t)}</td>
                  <td className="q-accent">{s.id}</td>
                  <td className="q-sig">{s.strat}</td>
                  <td className="font-medium">{s.sym}</td>
                  <td className={s.side > 0 ? "q-up" : "q-down"}>{s.side > 0 ? "Compra" : "Venta"}</td>
                  <td className="text-right">{fx(s.entry, d)}</td>
                  <td className="text-right q-down">{fx(s.stop, d)}</td>
                  <td className="text-right q-up">{fx(s.target, d)}</td>
                  <td className="text-right">{fx(s.rr, 2)}</td>
                  <td className="text-right">{fx(s.prob * 100, 0)}%</td>
                  <td className={`text-right ${tone(s.ev)}`}>{fxs(s.ev, 2)}</td>
                  <td className={`text-right ${open ? "q-sig" : "q-muted"}`}>{STATUS_LABEL[s.status]}</td>
                  <td className={`text-right font-medium ${tone(r)}`}>{fxs(r, 2)}</td>
                </tr>);
        })}
          </tbody>
        </table>
      </div>
    </>);
}
// ── Estrategias + curva del motor ──────────────────────────────────────
export function StrategiesBody({ q }) {
    const [hover, setHover] = useState(null);
    const eq = q.equity;
    const W = 600;
    const H = 140;
    const lo = Math.min(0, ...eq.map((e) => e[1]));
    const hi = Math.max(0.5, ...eq.map((e) => e[1]));
    const X = (i) => (i / Math.max(eq.length - 1, 1)) * W;
    const Y = (v) => 8 + (1 - (v - lo) / (hi - lo || 1)) * (H - 16);
    const path = eq.map((e, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(e[1]).toFixed(1)}`).join("");
    let peak = -Infinity;
    const maxDD = Math.min(0, ...eq.map((e) => ((peak = Math.max(peak, e[1])), e[1] - peak)));
    const he = hover !== null ? eq[hover] : null;
    return (<div className="flex min-h-0 flex-1 flex-col">
      <div className="q-scroll overflow-x-auto">
        <table className="q-table">
          <thead>
            <tr>
              {["Estrategia", "Curva", "Ops.", "Acierto", "PF", "E[R]", "Σ R", "Sharpe/op", "Abiertas", "Estado"].map((h, i) => (<th key={h} className={i > 1 ? "text-right" : ""}>
                  {h}
                </th>))}
            </tr>
          </thead>
          <tbody>
            {q.stats.map((s) => (<tr key={s.id} title={STRATEGIES[s.id].desc}>
                <td>
                  <span className="font-medium q-sig">{s.id}</span> <span className="q-muted">{s.name}</span>
                </td>
                <td>
                  <Spark data={[0, ...s.curve]} w={64} h={14} up={s.cumR >= 0}/>
                </td>
                <td className="text-right">{s.n}</td>
                <td className="text-right">{s.n ? `${Math.round(s.winRate * 100)}%` : "—"}</td>
                <td className="text-right">{s.n ? (s.pf >= 99 ? "∞" : fx(s.pf, 2)) : "—"}</td>
                <td className={`text-right ${tone(s.exp)}`}>{fxs(s.exp, 2)}</td>
                <td className={`text-right font-medium ${tone(s.cumR)}`}>{fxs(s.cumR, 1)}</td>
                <td className="text-right">{fxs(s.sharpe, 2)}</td>
                <td className="text-right">{s.open}</td>
                <td className="text-right">
                  {s.pausedFor > 0 ? (<span className="q-down" title="Cortacircuitos: últimas 12 operaciones con media < −0,3 R">
                      Pausa {s.pausedFor} b
                    </span>) : (<span className="q-up">Activa</span>)}
                </td>
              </tr>))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between px-3 pb-1 pt-3 text-[11px]">
        <span className="q-muted">Curva de capital del motor (Σ R)</span>
        <span>
          {he ? (<>
              <span className="q-muted">{clock(he[0])} </span>
              <span className={tone(he[1])}>{fxs(he[1], 2, " R")}</span>
            </>) : (<>
              <span className="q-muted">Máx. drawdown </span>
              <span className="q-down">{fxs(maxDD, 2, " R")}</span>
            </>)}
        </span>
      </div>
      <div className="min-h-[80px] flex-1 px-3 pb-3">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full" onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setHover(Math.max(0, Math.min(eq.length - 1, Math.round(((e.clientX - r.left) / r.width) * (eq.length - 1)))));
        }} onPointerLeave={() => setHover(null)}>
          <defs>
            <linearGradient id="eqg" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#6f86ff" stopOpacity="0.28"/>
              <stop offset="1" stopColor="#6f86ff" stopOpacity="0"/>
            </linearGradient>
          </defs>
          <line x1={0} x2={W} y1={Y(0)} y2={Y(0)} stroke="#273657" vectorEffect="non-scaling-stroke"/>
          {eq.length > 1 && (<>
              <path d={`${path}L${W},${H}L0,${H}Z`} fill="url(#eqg)"/>
              <path d={path} fill="none" stroke="#7b8fff" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
            </>)}
          {he && hover !== null && <line x1={X(hover)} x2={X(hover)} y1={0} y2={H} stroke="#c9d1e0" strokeOpacity="0.35" vectorEffect="non-scaling-stroke"/>}
        </svg>
      </div>
    </div>);
}
// ── Riesgo ────────────────────────────────────────────────────────────
export function RiskBody({ q, onSelect }) {
    const r = q.risk;
    const open = q.signals.filter((s) => s.status === "open");
    const total = open.reduce((a, s) => a + liveR(s, q.px[s.sym]?.p), 0);
    const maxCls = Math.max(1, ...(r?.byClass ?? []).map((c) => Math.max(c.long, c.short)));
    return (<div className="q-scroll min-h-0 flex-1 overflow-auto">
      <div className="grid grid-cols-2 gap-px border-b border-[var(--q-line)] bg-[var(--q-line)] md:grid-cols-4">
        {[
            ["P&L abierto", fxs(total, 2, " R"), tone(total)],
            ["VaR 95 % · 20 barras", r && r.var95 > 0 ? `−${fx(r.var95, 2)} R` : "0,00 R", r?.var95 ? "q-down" : ""],
            ["Riesgo hasta stops", r ? `${fx(r.openRisk, 2)} R` : "—", ""],
            ["ρ media posiciones", r ? fxs(r.avgCorr, 2) : "—", r && r.avgCorr > 0.4 ? "q-sig" : ""],
        ].map(([k, v, c]) => (<div key={k} className="bg-[var(--q-panel)] px-3 py-2">
            <p className="text-[10.5px] q-muted">{k}</p>
            <p className={`text-[16px] font-medium ${c}`}>{v}</p>
          </div>))}
      </div>
      <div className="grid gap-4 p-3 lg:grid-cols-2">
        <div>
          <p className="mb-1.5 text-[11px] q-muted">Exposición por clase (cortos ◂ │ ▸ largos)</p>
          {r?.byClass.map((c) => (<div key={c.cls} className="grid grid-cols-[1fr_118px_1fr] items-center gap-2 py-[3px] text-[11.5px]">
              <div className="flex justify-end">
                <span className="h-2 rounded-l-[2px] bg-[var(--q-down)]/75" style={{ width: `${(c.short / maxCls) * 100}%` }}/>
              </div>
              <span className="text-center q-muted">
                {c.short > 0 && <span className="q-down">{c.short} </span>}
                {CLASS_LABEL[c.cls]}
                {c.long > 0 && <span className="q-up"> {c.long}</span>}
              </span>
              <span className="h-2 rounded-r-[2px] bg-[var(--q-up)]/75" style={{ width: `${(c.long / maxCls) * 100}%` }}/>
            </div>))}
        </div>
        <table className="q-table self-start">
          <thead>
            <tr>
              <th>Posición</th>
              <th>Estrategia</th>
              <th className="text-right">Barras</th>
              <th className="text-right">R</th>
            </tr>
          </thead>
          <tbody>
            {open.map((s) => {
            const lr = liveR(s, q.px[s.sym]?.p);
            return (<tr key={s.id} className="cursor-pointer" onClick={() => onSelect(s.sym)}>
                  <td>
                    <span className={s.side > 0 ? "q-up" : "q-down"}>{s.side > 0 ? "▲" : "▼"}</span> <span className="font-medium">{s.sym}</span>
                  </td>
                  <td className="q-sig">{s.strat}</td>
                  <td className="text-right q-muted">{s.bars}</td>
                  <td className={`text-right ${tone(lr)}`}>{fxs(lr, 2)}</td>
                </tr>);
        })}
            {!open.length && (<tr>
                <td colSpan={4} className="q-muted">
                  Sin posiciones abiertas.
                </td>
              </tr>)}
          </tbody>
        </table>
      </div>
    </div>);
}
// ── Correlaciones ─────────────────────────────────────────────────────
export function CorrBody({ q, onSelect }) {
    const [hover, setHover] = useState(null);
    const r = q.risk;
    if (!r || !r.corr.length)
        return <p className="p-4 text-[12px] q-muted">Calculando correlaciones…</p>;
    const col = (v) => {
        const a = Math.min(1, Math.abs(v));
        return v >= 0 ? `rgba(226,121,84,${0.06 + a * 0.85})` : `rgba(77,141,255,${0.06 + a * 0.85})`;
    };
    return (<>
      <div className="q-tool text-[11px]">
        <span className="q-muted">ρ de Pearson · 60 barras</span>
        <span className="ml-auto">
          {hover ? (<>
              {r.syms[hover[0]]} × {r.syms[hover[1]]} <b className={hover[0] === hover[1] ? "" : r.corr[hover[0]][hover[1]] >= 0 ? "text-[#f0a07f]" : "text-[#8bb4ff]"}>ρ {fxs(r.corr[hover[0]][hover[1]], 2)}</b>
            </>) : (<span className="flex items-center gap-1.5 q-muted">
              −1 <span className="inline-block h-2 w-16 rounded-full" style={{ background: "linear-gradient(90deg, rgba(77,141,255,.9), #0b1222, rgba(226,121,84,.9))" }}/> +1
            </span>)}
        </span>
      </div>
      <div className="q-scroll min-h-0 flex-1 overflow-auto p-2">
        <table className="text-[9.5px]" onPointerLeave={() => setHover(null)}>
          <tbody>
            {r.syms.map((a, i) => (<tr key={a}>
                <td className={`pr-2 text-right ${hover?.[0] === i ? "text-white" : "q-muted"}`}>{a}</td>
                {r.syms.map((b, j) => (<td key={b} onPointerEnter={() => setHover([i, j])} onClick={() => onSelect(a)} className="h-[18px] w-[22px] cursor-pointer border border-[var(--q-panel)]" style={{ background: i === j ? "#1d2a46" : col(r.corr[i][j]), boxShadow: hover && hover[0] === i && hover[1] === j ? "inset 0 0 0 1px #fff" : undefined }}/>))}
              </tr>))}
            <tr>
              <td />
              {r.syms.map((b, j) => (<td key={b} className={`h-12 align-top ${hover?.[1] === j ? "text-white" : "q-muted"}`}>
                  <span className="block w-[22px] origin-top-left translate-x-[15px] translate-y-1 rotate-90 whitespace-nowrap">{b}</span>
                </td>))}
            </tr>
          </tbody>
        </table>
      </div>
    </>);
}
