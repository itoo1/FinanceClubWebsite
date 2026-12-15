/** Sesiones bursátiles para la barra de estado (no considera feriados). */
export const SESSIONS = [
    { code: "SYD", name: "Sídney (ASX)", tz: "Australia/Sydney", open: [10, 0], close: [16, 0] },
    { code: "TYO", name: "Tokio (TSE)", tz: "Asia/Tokyo", open: [9, 0], close: [15, 30] },
    { code: "LON", name: "Londres (LSE)", tz: "Europe/London", open: [8, 0], close: [16, 30] },
    { code: "NYC", name: "Nueva York (NYSE)", tz: "America/New_York", open: [9, 30], close: [16, 0] },
    { code: "SCL", name: "Santiago (BCS)", tz: "America/Santiago", open: [9, 30], close: [16, 0] },
];
function localParts(now, tz) {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "numeric", weekday: "short", hourCycle: "h23" }).formatToParts(now);
    const get = (t) => p.find((x) => x.type === t)?.value ?? "";
    return { h: Number(get("hour")), m: Number(get("minute")), wd: get("weekday") };
}
export function sessionState(now, s) {
    const { h, m, wd } = localParts(now, s.tz);
    if (wd === "Sat" || wd === "Sun")
        return { open: false, label: "Cerrado · fin de semana" };
    const t = h * 60 + m;
    const o = s.open[0] * 60 + s.open[1];
    const c = s.close[0] * 60 + s.close[1];
    if (t >= o && t < c) {
        const left = c - t;
        return { open: true, label: `Abierto · cierra en ${Math.floor(left / 60)} h ${left % 60} min` };
    }
    const until = t < o ? o - t : 24 * 60 - t + o;
    return { open: false, label: `Cerrado · abre en ${Math.floor(until / 60)} h ${until % 60} min` };
}
