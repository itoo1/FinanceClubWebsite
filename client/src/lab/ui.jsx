/** Kit de la interfaz Workspace: panel con pestañas, maximizable, y pequeños íconos. */
export function Panel({ tabs, active, onTab, id, max, onMax, right, className = "", children, }) {
    const isMax = max === id;
    return (<section className={`q-panel ${isMax ? "q-max absolute inset-1 z-30 shadow-[0_24px_64px_rgba(0,0,0,0.6)]" : `relative ${className}`}`}>
      <div className="q-tabs" role="tablist">
        {tabs.map((t) => (<button key={t.id} role="tab" aria-selected={active === t.id} onClick={() => onTab?.(t.id)} className="q-tab">
            {t.label}
          </button>))}
        <div className="ml-auto flex items-stretch">
          {right}
          <button className="q-icon" onClick={() => onMax(isMax ? null : id)} title={isMax ? "Restaurar (Esc)" : "Maximizar"} aria-label={isMax ? "Restaurar panel" : "Maximizar panel"}>
            {isMax ? <IconRestore /> : <IconMax />}
          </button>
        </div>
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
    </section>);
}
export function Seg({ value, onChange, options }) {
    return (<div className="flex items-center gap-0.5">
      {options.map(([v, l]) => (<button key={String(v)} className="q-btn" aria-pressed={value === v} onClick={() => onChange(v)}>
          {l}
        </button>))}
    </div>);
}
export function Sep() {
    return <span className="mx-1 h-3.5 w-px bg-[var(--q-line2)]" aria-hidden="true"/>;
}
const s = { width: 13, height: 13, fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" };
export const IconMax = () => (<svg viewBox="0 0 16 16" {...s}>
    <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5L9 7M2.5 13.5L7 9"/>
  </svg>);
export const IconRestore = () => (<svg viewBox="0 0 16 16" {...s}>
    <path d="M13.5 6.5h-4v-4M2.5 9.5h4v4M9.5 6.5L14 2M6.5 9.5L2 14"/>
  </svg>);
export const IconSearch = () => (<svg viewBox="0 0 16 16" {...s}>
    <circle cx="7" cy="7" r="4.5"/>
    <path d="M10.5 10.5L14 14"/>
  </svg>);
export const IconMenu = () => (<svg viewBox="0 0 16 16" {...s}>
    <path d="M2.5 4h11M2.5 8h11M2.5 12h11"/>
  </svg>);
export const IconHome = () => (<svg viewBox="0 0 16 16" {...s}>
    <path d="M2.5 7.5L8 3l5.5 4.5M4 6.5v6.5h3v-3.5h2V13h3V6.5"/>
  </svg>);
export const IconBack = () => (<svg viewBox="0 0 16 16" {...s}>
    <path d="M10 3L5 8l5 5"/>
  </svg>);
export const IconFwd = () => (<svg viewBox="0 0 16 16" {...s}>
    <path d="M6 3l5 5-5 5"/>
  </svg>);
export const IconBell = () => (<svg viewBox="0 0 16 16" {...s}>
    <path d="M4 11.5V7a4 4 0 018 0v4.5l1 1H3zM6.5 14h3"/>
  </svg>);
export const IconCalc = () => (<svg viewBox="0 0 16 16" {...s}>
    <rect x="3" y="2" width="10" height="12" rx="1"/>
    <path d="M5.5 5h5M5.5 8.5h1M9.5 8.5h1M5.5 11h1M9.5 11h1"/>
  </svg>);
export const IconChevron = ({ open }) => (<svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor" style={{ transform: open ? "none" : "rotate(-90deg)", transition: "transform .15s" }}>
    <path d="M3 5.5h10L8 11z"/>
  </svg>);
