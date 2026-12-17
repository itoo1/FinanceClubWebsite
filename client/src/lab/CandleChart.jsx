import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchBars, fx, fxs, clock, useBars, useTicks } from "./store";
import { Seg, Sep } from "./ui";
const C = { up: "#2fc26e", down: "#f2504b", gold: "#ff9a1f", blue: "#4f8cff", violet: "#b48cff", line: "#7b8fff", grid: "#1b1d22", axis: "#7a7f88", text: "#e4e6ea", panel: "#111215", ink: "#0a0b0d" };
const MONO = "var(--font-sans)";
const SPANS = [60, 120, 240];
export function CandleChart({ sym, digits, spread, signals }) {
    const [bars, setBars] = useState([]);
    const [forming, setForming] = useState(null);
    const [span, setSpan] = useState(120);
    const [sub, setSub] = useState("z");
    const [hover, setHover] = useState(null);
    const [mode, setMode] = useState("candle");
    const [ind, setInd] = useState(true);
    const [h, setH] = useState(480);
    const wrap = useRef(null);
    const [w, setW] = useState(900);
    const d = spread ? 2 : digits;
    useEffect(() => {
        const el = wrap.current;
        if (!el)
            return;
        const ro = new ResizeObserver(([e]) => {
            setW(Math.max(320, e.contentRect.width));
            setH(Math.max(300, e.contentRect.height));
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    useEffect(() => {
        let alive = true;
        setBars([]);
        setForming(null);
        fetchBars(sym)
            .then((r) => {
            if (!alive)
                return;
            setBars(r.bars);
            setForming(r.forming);
        })
            .catch(() => { });
        return () => {
            alive = false;
        };
    }, [sym]);
    useTicks(useCallback((m) => {
        const p = m.p[sym];
        if (p === undefined)
            return;
        setForming((f) => (f ? { ...f, h: Math.max(f.h, p), l: Math.min(f.l, p), c: p, v: f.v + (m.v[sym] ?? 0) } : { t: m.t, o: p, h: p, l: p, c: p, v: m.v[sym] ?? 0 }));
    }, [sym]));
    useBars(useCallback((m) => {
        const b = m.bars[sym];
        if (!b)
            return;
        setBars((bs) => [...bs.slice(-500), b]);
        setForming(null);
    }, [sym]));
    // Filas visibles: barras cerradas + la que se está formando (con los indicadores de la última cerrada)
    const rows = useMemo(() => {
        const vis = bars.slice(-(span - 1));
        if (forming && vis.length) {
            const last = vis[vis.length - 1];
            const o = last[4];
            vis.push([forming.t, o, Math.max(o, forming.h), Math.min(o, forming.l), forming.c, forming.v, last[6], last[7], last[8], last[9], last[10], last[11], last[12]]);
        }
        return vis;
    }, [bars, forming, span]);
    const H2 = Math.round(Math.min(110, Math.max(70, h * 0.2)));
    const HT = 20; // eje de tiempo
    const H1 = h - H2 - HT;
    const padR = 74;
    const padT = 26;
    const plotW = w - padR;
    const n = rows.length;
    const step = plotW / Math.max(span, 1);
    const X = (i) => (i + 0.5) * step + (span - n) * step;
    const sigs = signals.filter((s) => n && s.t >= rows[0][0]);
    const openSig = signals.find((s) => s.status === "open");
    const g = useMemo(() => {
        if (!n)
            return null;
        let lo = Infinity;
        let hi = -Infinity;
        for (const r of rows) {
            lo = Math.min(lo, r[3], spread ? r[3] : r[9]);
            hi = Math.max(hi, r[2], spread ? r[2] : r[8]);
        }
        if (openSig) {
            lo = Math.min(lo, openSig.stop, openSig.target, openSig.initStop);
            hi = Math.max(hi, openSig.stop, openSig.target, openSig.initStop);
        }
        const pad = (hi - lo) * 0.06 || Math.abs(hi) * 0.001 || 1;
        lo -= pad;
        hi += pad;
        const volTop = H1 * 0.82;
        const vmax = Math.max(...rows.map((r) => r[5]), 1);
        const Y = (v) => padT + (1 - (v - lo) / (hi - lo)) * (H1 - padT - 22);
        const V = (v) => H1 - 4 - (v / vmax) * (H1 - 4 - volTop);
        const ticks = [];
        const raw = (hi - lo) / 5;
        const mag = 10 ** Math.floor(Math.log10(raw));
        const st = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= raw) ?? raw;
        for (let v = Math.ceil(lo / st) * st; v <= hi; v += st)
            ticks.push(v);
        const path = (k) => rows.map((r, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(r[k]).toFixed(1)}`).join("");
        const band = `${rows.map((r, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(r[8]).toFixed(1)}`).join("")}${[...rows]
            .reverse()
            .map((r, j) => `L${X(n - 1 - j).toFixed(1)},${Y(r[9]).toFixed(1)}`)
            .join("")}Z`;
        // Sub-panel
        const subV = (r) => (sub === "z" ? (spread ? r[4] : r[10]) : r[11]);
        const sLo = sub === "z" ? Math.min(-3, ...rows.map(subV)) : 0;
        const sHi = sub === "z" ? Math.max(3, ...rows.map(subV)) : 100;
        const Ys = (v) => 8 + (1 - (v - sLo) / (sHi - sLo)) * (H2 - 16);
        const subPath = rows.map((r, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Ys(subV(r)).toFixed(1)}`).join("");
        return { Y, V, ticks, e1: path(6), e2: path(7), close: path(4), band, Ys, subPath, sLo, sHi, subV };
    }, [rows, n, openSig, spread, sub, span, w, h]); // eslint-disable-line react-hooks/exhaustive-deps
    const idxOf = (t) => {
        let k = -1;
        for (let i = 0; i < n; i++)
            if (rows[i][0] <= t)
                k = i;
        return k;
    };
    const onMove = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - r.left;
        const i = Math.round((x - (span - n) * step) / step - 0.5);
        if (i >= 0 && i < n && x < plotW)
            setHover({ i, y: e.clientY - r.top });
        else
            setHover(null);
    };
    const last = rows[n - 1];
    const hr = hover ? rows[hover.i] : last;
    const lastUp = last ? last[4] >= last[1] : true;
    return (<div className="flex h-full flex-col">
      <div className="q-tool">
        <span className="font-semibold text-white">{sym}</span>
        <span className="hidden q-muted sm:inline">{spread ? "Z-score del spread" : "Barras de 5 min"}</span>
        <Sep />
        <Seg value={mode} onChange={setMode} options={[["candle", "Velas"], ["line", "Línea"]]}/>
        {!spread && (<>
            <Sep />
            <button className="q-btn" aria-pressed={ind} onClick={() => setInd((x) => !x)}>
              EMA · Bandas
            </button>
          </>)}
        <span className="ml-auto"/>
        <Seg value={span} onChange={setSpan} options={SPANS.map((x) => [x, `${x} b`])}/>
      </div>

      <div ref={wrap} className="relative min-h-[300px] flex-1 cursor-crosshair select-none overflow-hidden" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        {/* Lectura OHLC + leyenda */}
        {hr && (<div className="pointer-events-none absolute left-2 top-1.5 z-10 flex flex-wrap items-center gap-x-3 text-[11px]">
            <span className="q-muted">{clock(hr[0])}</span>
            <span>
              <span className="q-faint">A</span> {fx(hr[1], d)} <span className="q-faint">M</span> {fx(hr[2], d)} <span className="q-faint">m</span> {fx(hr[3], d)} <span className="q-faint">C</span>{" "}
              <span className={hr[4] >= hr[1] ? "q-up" : "q-down"}>{fx(hr[4], d)}</span>
            </span>
            {!spread && ind && (<>
                <span style={{ color: C.blue }}>━ EMA 12</span>
                <span style={{ color: C.violet }}>━ EMA 48</span>
                <span className="q-muted">▒ Bandas 2σ</span>
              </>)}
            <span className="q-sig">▲▼ Señal del motor</span>
          </div>)}

        {!g ? (<div className="flex h-full items-center justify-center text-[12px] q-faint">Cargando serie…</div>) : (<svg width={w} height={h} className="absolute inset-0 block">
            <defs>
              <linearGradient id={`ar-${sym}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={C.line} stopOpacity="0.32"/>
                <stop offset="1" stopColor={C.line} stopOpacity="0"/>
              </linearGradient>
            </defs>
            {/* grilla + eje */}
            {g.ticks.map((v) => (<g key={v}>
                <line x1={0} x2={plotW} y1={g.Y(v)} y2={g.Y(v)} stroke={C.grid}/>
                <text x={plotW + 6} y={g.Y(v) + 3.5} fontSize="10" fill={C.axis} fontFamily={MONO}>
                  {fx(v, d)}
                </text>
              </g>))}
            <line x1={plotW} x2={plotW} y1={0} y2={H1 + H2} stroke="#2a2d33"/>
            {/* eje de tiempo */}
            <g transform={`translate(0, ${H1 + H2})`}>
              <line x1={0} x2={plotW} y1={0} y2={0} stroke="#2a2d33"/>
              {rows.map((r, i) => i % Math.max(1, Math.round(span / 6)) === 0 && X(i) > 24 && X(i) < plotW - 24 ? (<g key={`t${i}`}>
                    <line x1={X(i)} x2={X(i)} y1={0} y2={4} stroke="#3a3d44"/>
                    <text x={X(i)} y={14} fontSize="10" fill={C.axis} textAnchor="middle" fontFamily={MONO}>
                      {clock(r[0]).slice(0, 5)}
                    </text>
                  </g>) : null)}
            </g>

            {!spread && ind && <path d={g.band} fill={C.blue} fillOpacity="0.06"/>}
            {spread && [-2, 0, 2].map((v) => <line key={v} x1={0} x2={plotW} y1={g.Y(v)} y2={g.Y(v)} stroke={v ? C.gold : C.axis} strokeOpacity={v ? 0.35 : 0.5} strokeDasharray="3 3"/>)}

            {/* volumen */}
            {!spread &&
                rows.map((r, i) => (<rect key={`v${i}`} x={X(i) - step * 0.35} y={g.V(r[5])} width={Math.max(1, step * 0.7)} height={H1 - 4 - g.V(r[5])} fill={r[4] >= r[1] ? C.up : C.down} opacity="0.18"/>))}

            {/* velas: alcistas huecas, bajistas rellenas — o línea con área */}
            {mode === "candle" ? (rows.map((r, i) => {
                const up = r[4] >= r[1];
                const col = up ? C.up : C.down;
                const yO = g.Y(r[1]);
                const yC = g.Y(r[4]);
                const bw = Math.max(1, step * 0.62);
                return (<g key={i} opacity={i === n - 1 && forming ? 0.85 : 1}>
                    <line x1={X(i)} x2={X(i)} y1={g.Y(r[2])} y2={g.Y(r[3])} stroke={col} strokeWidth="1"/>
                    <rect x={X(i) - bw / 2} y={Math.min(yO, yC)} width={bw} height={Math.max(1, Math.abs(yC - yO))} fill={up ? C.panel : col} stroke={col} strokeWidth="1"/>
                  </g>);
            })) : (<>
                <path d={`${g.close}L${X(n - 1)},${H1 - 4}L${X(0)},${H1 - 4}Z`} fill={`url(#ar-${sym})`}/>
                <path d={g.close} fill="none" stroke={C.line} strokeWidth="1.8" strokeLinejoin="round"/>
              </>)}

            {!spread && ind && (<>
                <path d={g.e1} fill="none" stroke={C.blue} strokeWidth="1.5"/>
                <path d={g.e2} fill="none" stroke={C.violet} strokeWidth="1.5"/>
              </>)}

            {/* operaciones cerradas: línea de entrada a salida */}
            {sigs
                .filter((s) => s.status !== "open" && s.exitT)
                .map((s) => {
                const a = idxOf(s.t);
                const b = idxOf(s.exitT);
                if (a < 0 || b < 0)
                    return null;
                const col = (s.r ?? 0) > 0 ? C.up : (s.r ?? 0) < 0 ? C.down : C.axis;
                return (<g key={`c${s.id}`}>
                    <line x1={X(a)} x2={X(b)} y1={g.Y(s.entry)} y2={g.Y(s.exit)} stroke={col} strokeWidth="1.2" strokeDasharray="4 2"/>
                    <rect x={X(b) - 3} y={g.Y(s.exit) - 3} width="6" height="6" fill={col}/>
                  </g>);
            })}

            {/* operación abierta: entrada, stop y objetivo */}
            {openSig &&
                (() => {
                    const a = Math.max(0, idxOf(openSig.t));
                    const lines = [
                        { v: openSig.entry, c: C.gold, l: "ENT", dash: "" },
                        { v: openSig.stop, c: C.down, l: openSig.stop === openSig.entry ? "BE" : "SL", dash: "5 3" },
                        { v: openSig.target, c: C.up, l: "TP", dash: "5 3" },
                    ];
                    return lines.map((x) => (<g key={x.l}>
                    <line x1={X(a)} x2={plotW} y1={g.Y(x.v)} y2={g.Y(x.v)} stroke={x.c} strokeDasharray={x.dash} strokeWidth="1.2" opacity="0.9"/>
                    <rect x={plotW + 1} y={g.Y(x.v) - 8} width={padR - 2} height="16" fill={x.c} opacity="0.9"/>
                    <text x={plotW + 5} y={g.Y(x.v) + 3.5} fontSize="10" fill={C.ink} fontWeight="600" fontFamily={MONO}>
                      {x.l} {fx(x.v, d)}
                    </text>
                  </g>));
                })()}

            {/* marcas de señal */}
            {sigs.map((s) => {
                const i = idxOf(s.t);
                if (i < 0)
                    return null;
                const r = rows[i];
                const y = s.side === 1 ? g.Y(r[3]) + 14 : g.Y(r[2]) - 14;
                const pts = s.side === 1 ? `${X(i)},${y - 7} ${X(i) - 6},${y + 4} ${X(i) + 6},${y + 4}` : `${X(i)},${y + 7} ${X(i) - 6},${y - 4} ${X(i) + 6},${y - 4}`;
                return (<g key={`s${s.id}`}>
                  <polygon points={pts} fill={C.gold} stroke={C.ink} strokeWidth="1"/>
                  <text x={X(i)} y={s.side === 1 ? y + 15 : y - 9} fontSize="8.5" fill={C.gold} textAnchor="middle" fontFamily={MONO}>
                    {s.strat}
                  </text>
                </g>);
            })}

            {/* precio vivo */}
            {last && (<g>
                <line x1={0} x2={plotW} y1={g.Y(last[4])} y2={g.Y(last[4])} stroke={lastUp ? C.up : C.down} strokeOpacity="0.5" strokeDasharray="1 2"/>
                <rect x={plotW + 1} y={g.Y(last[4]) - 8} width={padR - 2} height="16" fill={lastUp ? C.up : C.down}/>
                <text x={plotW + 5} y={g.Y(last[4]) + 3.5} fontSize="10.5" fill={C.ink} fontWeight="700" fontFamily={MONO}>
                  {fx(last[4], d)}
                </text>
              </g>)}

            {/* sub-panel */}
            <g transform={`translate(0, ${H1})`}>
              <line x1={0} x2={plotW} y1={0} y2={0} stroke={C.grid}/>
              {(sub === "z" ? [-2, 0, 2] : [30, 50, 70]).map((v) => (<g key={v}>
                  <line x1={0} x2={plotW} y1={g.Ys(v)} y2={g.Ys(v)} stroke={v === 0 || v === 50 ? C.axis : C.gold} strokeOpacity={v === 0 || v === 50 ? 0.4 : 0.35} strokeDasharray="3 3"/>
                  <text x={plotW + 6} y={g.Ys(v) + 3.5} fontSize="9.5" fill={C.axis} fontFamily={MONO}>
                    {sub === "z" ? fxs(v, 0, "σ") : v}
                  </text>
                </g>))}
              <path d={g.subPath} fill="none" stroke={C.text} strokeOpacity="0.85" strokeWidth="1.3"/>
              {hover && <circle cx={X(hover.i)} cy={g.Ys(g.subV(rows[hover.i]))} r="3" fill={C.text}/>}
            </g>

            {/* cruceta */}
            {hover && (<g pointerEvents="none">
                <line x1={X(hover.i)} x2={X(hover.i)} y1={0} y2={H1 + H2} stroke="#c9ccd2" strokeOpacity="0.35"/>
                {hover.y < H1 && (<>
                    <line x1={0} x2={plotW} y1={hover.y} y2={hover.y} stroke="#c9ccd2" strokeOpacity="0.35"/>
                    <rect x={plotW + 1} y={hover.y - 8} width={padR - 2} height="16" fill="#2a3550"/>
                    <text x={plotW + 5} y={hover.y + 3.5} fontSize="10" fill="#fff" fontFamily={MONO}>
                      {fx(invY(hover.y, g), d)}
                    </text>
                  </>)}
              </g>)}
          </svg>)}
        <div className="absolute left-2 flex items-center gap-1 text-[10.5px]" style={{ top: H1 + 4 }}>
          {["z", "rsi"].map((k) => (<button key={k} onClick={() => setSub(k)} className="q-btn !h-[18px]" aria-pressed={sub === k}>
              {k === "z" ? (spread ? "Z del spread" : "Z-score 20") : "RSI 14"}
            </button>))}
          {hover && g && <span className="q-muted">{sub === "z" ? fxs(g.subV(rows[hover.i]), 2, "σ") : fx(g.subV(rows[hover.i]), 1)}</span>}
        </div>
      </div>
    </div>);
}
/** Inversa de la escala vertical (lineal) para la etiqueta de la cruceta. */
function invY(y, g) {
    const y0 = g.Y(0);
    const y1 = g.Y(1);
    return (y - y0) / (y1 - y0);
}
