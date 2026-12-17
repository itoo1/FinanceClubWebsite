import "@fontsource-variable/inter/index.css";
import "./lab.css";
import { useEffect, useRef, useState } from "react";
import { SESSIONS, sessionState } from "./sessions";
import { clock, fx, fxs, useQuant } from "./store";
import { CandleChart } from "./CandleChart";
import { BarsBody, BlotterBody, CorrBody, EventsBody, MonitorBody, QuoteBody, RiskBody, StrategiesBody, TicketBody, tone } from "./panels";
import { Panel } from "./ui";
/** Terminal quant: espacio de trabajo con paneles que reaccionan en vivo al motor. */
export function QuantTerminal() {
    const q = useQuant();
    const [sym, setSym] = useState("ES");
    const [follow, setFollow] = useState(false);
    const [alerts, setAlerts] = useState([]);
    const [max, setMax] = useState(null);
    const [bl, setBl] = useState("quote");
    const [tr, setTr] = useState("chart");
    const [br, setBr] = useState("events");
    const seen = useRef(null);
    const root = useRef(null);
    // Alertas: señales nuevas desde que se abrió la terminal (y modo "seguir al motor")
    useEffect(() => {
        if (!q.signals.length)
            return;
        if (!seen.current) {
            seen.current = new Set(q.signals.map((s) => s.id));
            return;
        }
        const fresh = q.signals.filter((s) => !seen.current.has(s.id));
        if (!fresh.length)
            return;
        fresh.forEach((s) => seen.current.add(s.id));
        setAlerts((a) => [...fresh, ...a].slice(0, 3));
        if (follow)
            setSym(fresh[0].sym);
        const ids = fresh.map((s) => s.id);
        setTimeout(() => setAlerts((a) => a.filter((x) => !ids.includes(x.id))), 7000);
    }, [q.signals, follow]);
    // Teclado: ↑/↓ recorre instrumentos, F sigue al motor, Esc restaura el panel maximizado
    useEffect(() => {
        const onKey = (e) => {
            // Solo responde cuando el cursor o el foco están sobre la terminal (no secuestra el scroll del sitio)
            const el = root.current;
            if (!el || !(el.matches(":hover") || el.contains(document.activeElement)))
                return;
            if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName))
                return;
            const syms = q.meta.map((m) => m.sym);
            const i = syms.indexOf(sym);
            if (e.key === "ArrowDown" || e.key === "j") {
                e.preventDefault();
                setSym(syms[Math.min(i + 1, syms.length - 1)]);
            }
            else if (e.key === "ArrowUp" || e.key === "k") {
                e.preventDefault();
                setSym(syms[Math.max(i - 1, 0)]);
            }
            else if (e.key === "f")
                setFollow((f) => !f);
            else if (e.key === "Escape")
                setMax(null);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [q.meta, sym]);
    const meta = q.meta.find((m) => m.sym === sym);
    const select = (s) => setSym(s);
    const pm = { max, onMax: setMax };
    if (!q.meta.length)
        return (<div className="flex h-full items-center justify-center">
        <span className={`text-[12px] ${q.status === "error" ? "q-down" : "animate-pulse q-muted"}`}>{q.status === "error" ? "No se pudo conectar con los datos de mercado. Reintentando en unos segundos…" : "Cargando barras de 5 minutos desde Yahoo Finance y calibrando estrategias…"}</span>
      </div>);
    return (<div ref={root} className="flex h-full flex-col">
      <EngineBar q={q} follow={follow} onFollow={() => setFollow((f) => !f)}/>

      <div className="relative min-h-0 flex-1 overflow-y-auto p-1 xl:overflow-hidden">
        <div className="grid gap-1 xl:h-full xl:grid-cols-[minmax(0,43fr)_minmax(0,57fr)] xl:grid-rows-[minmax(0,57fr)_minmax(0,43fr)]">
          <Panel id="mon" {...pm} tabs={[{ id: "mon", label: "Monitor de mercado" }]} active="mon" className="h-[520px] xl:h-auto">
            <MonitorBody q={q} selected={sym} onSelect={select}/>
          </Panel>

          <Panel id="tr" {...pm} tabs={[
            { id: "chart", label: "Gráfico" },
            { id: "depth", label: "Barras" },
        ]} active={tr} onTab={setTr} className="h-[560px] xl:h-auto">
            {tr === "chart" ? meta && <CandleChart key={sym} sym={sym} digits={meta.digits} spread={meta.cls === "Spreads"} signals={q.signals.filter((s) => s.sym === sym)}/> : <BarsBody q={q} sym={sym}/>}
          </Panel>

          <Panel id="bl" {...pm} tabs={[
            { id: "quote", label: `Cotización · ${sym}` },
            { id: "ticket", label: "Señal" },
            { id: "strat", label: "Estrategias" },
        ]} active={bl} onTab={setBl} className="h-[400px] xl:h-auto">
            {bl === "quote" ? <QuoteBody q={q} sym={sym}/> : bl === "ticket" ? <TicketBody q={q} sym={sym}/> : <StrategiesBody q={q}/>}
          </Panel>

          <Panel id="br" {...pm} tabs={[
            { id: "events", label: "Eventos del motor" },
            { id: "blotter", label: "Blotter" },
            { id: "risk", label: "Riesgo" },
            { id: "corr", label: "Correlaciones" },
        ]} active={br} onTab={setBr} className="h-[420px] xl:h-auto">
            {br === "events" ? <EventsBody q={q} onSelect={select}/> : br === "blotter" ? <BlotterBody q={q} onSelect={select}/> : br === "risk" ? <RiskBody q={q} onSelect={select}/> : <CorrBody q={q} onSelect={select}/>}
          </Panel>
        </div>
      </div>

      <StatusLine q={q}/>

      {/* Alertas de nuevas señales */}
      <div className="pointer-events-none absolute bottom-10 right-4 z-50 flex w-[320px] flex-col gap-2">
        {alerts.map((s) => {
            const m = q.meta.find((x) => x.sym === s.sym);
            const d = m?.cls === "Spreads" ? 2 : (m?.digits ?? 2);
            return (<button key={s.id} onClick={() => {
                    setSym(s.sym);
                    setBl("ticket");
                }} className="animate-slide-in pointer-events-auto overflow-hidden rounded-[4px] border border-[var(--q-line2)] bg-[#17181c]/95 text-left shadow-[0_16px_40px_rgba(0,0,0,0.55)] backdrop-blur">
              <div className="flex items-center justify-between border-b border-[var(--q-line)] px-3 py-1.5 text-[10.5px]">
                <span className="flex items-center gap-1.5 font-semibold uppercase tracking-[0.08em] q-sig">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--q-sig)]"/> Nueva señal · {s.strat}
                </span>
                <span className="q-faint">{clock(s.t)}</span>
              </div>
              <div className="px-3 py-2">
                <p className="text-[15px] font-medium">
                  <span className={s.side > 0 ? "q-up" : "q-down"}>{s.side > 0 ? "▲ Compra" : "▼ Venta"}</span> {s.sym} <span className="text-[12px] font-normal q-muted">@ {fx(s.entry, d)}</span>
                </p>
                <p className="mt-0.5 text-[11px] q-muted">
                  P {fx(s.prob * 100, 0)}% · E[R] <span className={tone(s.ev)}>{fxs(s.ev, 2)}</span> · B/R {fx(s.rr, 1)} · score {s.score}
                </p>
              </div>
            </button>);
        })}
      </div>
    </div>);
}
/** Franja del motor: estado, contadores y métricas agregadas. */
function EngineBar({ q, follow, onFollow }) {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, []);
    const c = q.counters;
    const closed = q.signals.filter((s) => s.status !== "open");
    const wins = closed.filter((s) => (s.r ?? 0) > 0).length;
    const gw = closed.reduce((a, s) => a + Math.max(0, s.r ?? 0), 0);
    const gl = closed.reduce((a, s) => a - Math.min(0, s.r ?? 0), 0);
    const cum = q.equity.length ? q.equity[q.equity.length - 1][1] : 0;
    const up = q.startedAt ? Math.floor((now - q.startedAt) / 1000) : 0;
    const live = q.status === "live";
    const items = [
        ["Datos", <span key="d" className="q-sig">Yahoo Finance · barras de {q.config?.barMin ?? 5} min</span>],
        ["Activo", `${Math.floor(up / 3600)}h ${String(Math.floor((up % 3600) / 60)).padStart(2, "0")}m`],
        ["Barras procesadas", c ? c.bars.toLocaleString("es-CL") : "—"],
        ["Candidatas · emitidas · filtradas", c ? `${c.candidates} · ${c.emitted} · ${c.filtered}` : "—"],
        ["Σ R motor", fxs(cum, 1, " R"), tone(cum)],
        ["Acierto", closed.length ? `${Math.round((wins / closed.length) * 100)}%` : "—"],
        ["Profit factor", gl ? fx(gw / gl, 2) : "—"],
        ["Abiertas", String(q.signals.filter((s) => s.status === "open").length)],
        ["VaR 95 %", q.risk && q.risk.var95 > 0 ? `−${fx(q.risk.var95, 2)} R` : "0,00 R", q.risk?.var95 ? "q-down" : ""],
    ];
    return (<div className="q-scroll flex h-9 shrink-0 items-stretch overflow-x-auto border-b border-[var(--q-line)] bg-[#0d0e11]">
      <div className="flex items-center gap-2 border-r border-[var(--q-line)] px-3">
        <span className={`h-2 w-2 rounded-full ${live ? "live-dot bg-[var(--q-up)]" : "bg-[var(--q-down)]"}`}/>
        <span className="whitespace-nowrap text-[11.5px] font-semibold tracking-[0.04em] text-white">Motor quant</span>
        <span className={`whitespace-nowrap text-[11px] ${live ? "q-up" : "q-down"}`}>{live ? "En vivo" : q.status === "connecting" ? "Conectando" : q.status === "stale" ? "Reconectando" : "Sin conexión"}</span>
      </div>
      {items.map(([k, v, cl]) => (<div key={k} className="flex items-center gap-2 whitespace-nowrap border-r border-[var(--q-line)] px-2.5 text-[11.5px]">
          <span className="q-muted">{k}</span>
          <span className={`font-medium ${cl ?? ""}`}>{v}</span>
        </div>))}
      <div className="ml-auto flex items-center px-2">
        <button className="q-btn whitespace-nowrap" aria-pressed={follow} onClick={onFollow} title="Atajo: F">
          {follow ? "● Siguiendo al motor" : "○ Seguir al motor"}
        </button>
      </div>
    </div>);
}
/** Barra de estado inferior: sesiones, última actualización de datos, atajos y aviso. */
function StatusLine({ q }) {
    const [now, setNow] = useState(null);
    useEffect(() => {
        setNow(new Date());
        const id = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(id);
    }, []);
    return (<div className="q-scroll flex h-7 shrink-0 items-center gap-4 overflow-x-auto whitespace-nowrap border-t border-[var(--q-line)] bg-[#141518] px-3 text-[11px] q-muted">
      {SESSIONS.map((s) => {
            const st = now ? sessionState(now, s) : { open: false, label: "" };
            return (<span key={s.code} className="flex items-center gap-1.5" title={`${s.name}: ${st.label} (no considera feriados)`}>
            <span className={`h-1.5 w-1.5 rounded-full ${st.open ? "bg-[var(--q-up)]" : "bg-[#3a3d44]"}`}/>
            <span className={st.open ? "text-[#c9ccd2]" : ""}>{s.code}</span>
          </span>);
        })}
      <span className="h-3 w-px bg-[var(--q-line2)]"/>
      <span>Datos al {q.feedAt ? new Date(q.feedAt).toLocaleTimeString("es-CL", { timeZone: "America/Santiago", hourCycle: "h23" }) : "—"}</span>
      <span className="hidden q-faint lg:inline">↑↓ instrumento · F seguir · ⤢ maximizar · Esc restaurar</span>
      <span className="ml-auto q-faint">Precios de Yahoo Finance (pueden venir con retraso) · señales educativas, no son recomendaciones.</span>
      <span className="text-[#c9ccd2]">SCL {now?.toLocaleTimeString("es-CL", { timeZone: "America/Santiago", hourCycle: "h23" }) ?? "--:--:--"}</span>
    </div>);
}
