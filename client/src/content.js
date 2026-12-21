// Contenido estático del Finance Club UdeC.
// Miembros, eventos y reports vienen de la API (server/index.js).
// Todo lo marcado con "EJEMPLO" es contenido de relleno: reemplázalo por el real.

export const BRAND_FULL = 'Finance Club UdeC'
export const EMAIL = 'financeclub@udec.cl'
export const FORMSPREE_URL = 'https://formspree.io/f/mrednzvj'
export const SOCIAL = {
  linkedin: 'https://www.linkedin.com/company/finance-club-udec/',
  instagram: 'https://www.instagram.com/fcudec/',
}

// Acepta una ruta local ("/images/...") o un id de foto de Unsplash
export const img = (id, w = 1600) =>
  id.startsWith('/') ? id : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`

// Imágenes de respaldo (Unsplash) que se ven mientras cargan los videos
export const IMAGES = {
  towers: '1486406146926-c627a92ad1ab',
  chart: '1611974789855-9c2a0a7236a3',
  dashboard: '1551288049-bebda4e38f71',
  city: '1477959858617-67f85cf4f1df',
  meeting: '1521737604893-d14cc237f11d',
  desk: '1460925895917-afdab827c52f',
  books: '1554224155-6726b3ff858f',
  coins: '1559526324-4b87b5e36e44',
  trading: '1518186285589-2f7649de83e0',
  code: '1555066931-4365d14bab8c',
  copper: '1513828583688-c52646db42da',
  quant: '1649003515353-c58a239cf662',
}

// Videos gratuitos de Mixkit (licencia libre). hd = existe versión 1080p.
export const VIDEOS = {
  hero: { id: 49845, hd: true },     // Edificios corporativos de vidrio, vista aérea
  club: { id: 4128, hd: false },     // Cinta de cotizaciones en un edificio
  markets: { id: 12748, hd: false }, // Mapa del mundo digital
  events: { id: 4547, hd: true },    // Reunión de trabajo alrededor de una mesa
  night: { id: 49878, hd: true },    // Gran ciudad de noche desde el aire
}
export const videoSrc = (v, quality) =>
  `https://assets.mixkit.co/videos/${v.id}/${v.id}-${v.hd ? quality : 720}.mp4`

/* ───────────────────────── Navegación ───────────────────────── */

export const NAV = [
  {
    label: 'El Club', href: '/club',
    children: [
      { label: 'Sobre el club', href: '/club#sobre' },
      { label: 'Pilares', href: '/club#pilares' },
      { label: 'Equipos de trabajo', href: '/club#equipos' },
      { label: 'Directiva', href: '/club#directiva' },
      { label: 'Historia', href: '/club#historia' },
      { label: 'Partners', href: '/club#partners' },
    ],
  },
  {
    label: 'Mercados', href: '/mercados',
    children: [
      { label: 'FC Lab · Terminal', href: '/mercados' },
      { label: 'Cómo funciona', href: '/mercados#como-funciona' },
      { label: 'Cotizaciones en vivo', href: '/mercados#cotizaciones' },
    ],
  },
  {
    label: 'Reports', href: '/reports',
    children: [
      { label: 'Todos los reports', href: '/reports' },
      { label: 'Research', href: '/reports?area=Research' },
      { label: 'Valuation', href: '/reports?area=Valuation' },
      { label: 'Quant', href: '/reports?area=Quant' },
      { label: 'Trading', href: '/reports?area=Trading' },
    ],
  },
  {
    label: 'Eventos', href: '/eventos',
    children: [
      { label: 'Eventos del club', href: '/eventos' },
      { label: 'Eventos de la industria', href: '/eventos#industria' },
    ],
  },
  {
    label: 'Directorio', href: '/directorio',
    children: [
      { label: 'Directiva', href: '/directorio#directiva' },
      { label: 'Miembros', href: '/directorio#miembros' },
    ],
  },
]

/* ───────────────────────── Club ───────────────────────── */

export const PILLARS = [
  { num: '01', area: 'Análisis', title: 'Rigor cuantitativo', body: 'Modelos de valoración, macroeconomía aplicada y gestión del riesgo. Cada tesis de inversión requiere datos sólidos y argumentación rigurosa.' },
  { num: '02', area: 'Mercados', title: 'Práctica real', body: 'Carteras simuladas, análisis de empresas cotizadas e informes de research propios. El aprendizaje ocurre en contacto con los mercados reales.' },
  { num: '03', area: 'Red', title: 'Network profesional', body: 'Alumni en fondos de inversión, banca de inversión y consultoría estratégica.' },
  { num: '04', area: 'Ética', title: 'Finanzas responsables', body: 'El impacto social del capital, los criterios ESG y la responsabilidad del sector financiero en una economía sostenible son parte de nuestra formación.' },
]

// Equipos de trabajo (coinciden con las áreas de los miembros en la API)
export const TEAMS = [
  { num: '01', name: 'Quantitative', body: 'Modelos estadísticos, backtesting y desarrollo de estrategias de inversión internas.', tags: ['Programación', 'Series de tiempo', 'Backtesting'] },
  { num: '02', name: 'Valuation', body: 'Valoración de empresas por DCF y múltiplos, tesis de inversión y cobertura de compañías chilenas.', tags: ['DCF', 'Múltiplos', 'Equity research'] },
  { num: '03', name: 'Trading', body: 'Análisis técnico, gestión de posiciones y participación en torneos interuniversitarios de trading.', tags: ['Gestión de riesgo', 'Derivados', 'Torneos'] },
  { num: '04', name: 'Research', body: 'Informes macro y sectoriales, seguimiento de política monetaria y publicaciones del club.', tags: ['Macro', 'Renta fija', 'Publicaciones'] },
]

export const GALLERY = [
  { src: '/images/galeria/btg-day.webp', partner: 'BTG Pactual', location: 'Santiago', title: 'BTG Day: panel de expertos con ejecutivos de Tesorería, Asset Management y Macro Research' },
  { src: '/images/galeria/lse-charla.webp', partner: 'London School of Economics · Fundación Luksic', location: 'Concepción', title: 'Charla de Nathan Brennan sobre programas de postgrado en LSE' },
  { src: '/images/galeria/fen-xtb-kickoff.webp', partner: 'FEN Investment Group · XTB', location: 'Santiago', title: 'Kick-off del Torneo Interuniversitario de Trading con la directiva del club' },
  { src: '/images/galeria/bloomberg-oficinas.webp', partner: 'Bloomberg', location: 'Santiago', title: 'Visita a las oficinas y sesión en Terminal Bloomberg' },
  { src: '/images/galeria/itau-edificio.webp', partner: 'Itaú', location: 'Santiago', title: 'Charla con Luis Pérez, operador senior de la mesa de dinero' },
  { src: '/images/galeria/bain-santiago-charla.webp', partner: 'Bain & Company', location: 'Santiago', title: 'Charla proceso selectivo AC / ACI 2026' },
  { src: '/images/galeria/bain-networking.webp', partner: 'Bain & Company', location: 'Santiago', title: 'Instancia de networking con partners y consultores' },
  { src: '/images/galeria/santiago-viaje.webp', partner: 'Delegación UdeC', location: 'Santiago', title: 'Viaje institucional del club al distrito financiero' },
  { src: '/images/galeria/directiva-lab-finanzas.webp', partner: 'Finance Club UdeC', location: 'Concepción', title: 'Directiva 2026 en el Laboratorio de Finanzas FACEA' },
]

export const PARTNERS = [
  { name: 'Bloomberg', cat: 'Datos & Terminal', tag: 'Socio fundador', logo: '/images/partners/bloomberg.png', logoClass: 'wordmark', desc: 'Acceso a terminales Bloomberg para análisis de mercados en tiempo real, datos históricos y herramientas de research profesional.' },
  { name: 'Itaú', cat: 'Banca & Servicios Financieros', tag: 'Socio fundador', logo: '/images/partners/itau.png', logoClass: 'square', desc: 'Apoya al Laboratorio de Finanzas de la facultad y al club con capacitaciones profesionales. Conecta a los estudiantes con el ecosistema financiero regional.' },
  { name: 'BTG Pactual', cat: 'Banca de Inversión', tag: 'Socio institucional', logo: '/images/partners/btg-logo.png', logoClass: 'tall', desc: 'Banco de inversión líder en Latinoamérica. Aporta experiencia en mercados de capitales y formación profesional para los miembros del club.' },
  { name: 'Bain & Company', cat: 'Consultoría Estratégica', tag: 'Socio en eventos', logo: '/images/partners/bain-logo.png', logoClass: 'wordmark', desc: 'Una de las consultoras estratégicas más reconocidas del mundo. Colabora con el club en eventos, formación profesional y acercamiento al mundo corporativo.' },
  { name: 'J.P. Morgan', cat: 'Banca de Inversión', tag: 'Socio en eventos', logo: '/images/partners/jpmorgan-logo.png', logoClass: 'invert', desc: 'Colabora con el club a través de charlas sobre mercados globales, banca de inversión y desarrollo profesional en finanzas.' },
  { name: 'Macabacus', cat: 'Software de Modelación Financiera', tag: 'Socio en herramientas', logo: '/images/partners/macabacus-logo.svg', logoClass: 'wordmark', desc: 'Herramientas para Excel y PowerPoint usadas en banca de inversión y private equity. Apoya al club en modelación financiera y presentaciones de análisis.' },
  { name: 'London School of Economics', cat: 'Formación Académica Internacional', tag: 'Socio académico', logo: '/images/partners/lse-logo.png', desc: 'Colabora con el club organizando charlas sobre el proceso de admisión y postulación a sus programas de MSc.' },
]

export const BENEFITS = [
  'Acceso a terminales Bloomberg',
  'Certificación Bloomberg Market Concepts',
  'Informes de research exclusivos',
  'Red de contactos en la industria',
  'Competición semestral de carteras',
  'Talleres con profesionales',
]

// Actividades ya realizadas (página Eventos)
export const ACTIVITIES = [
  { id: 'act-cfa', img: '/images/actividades/cfa-research-challenge.jpg', day: '', month: 'OCT', date: 'Oct 2026', tag: 'Competencia', category: 'Competición', title: 'CFA Institute Research Challenge', body: 'El equipo del club en el lanzamiento del Research Challenge 2026–2027 del CFA Institute.', pos: 'center 30%' },
  { id: 'act-fs2', img: '/images/actividades/fintech-session-2-avalanche.jpg', day: '', month: 'DIC', date: 'Dic 2026', tag: 'Fintech Session 2', category: 'Conferencia', title: 'Charla con team1 de Avalanche', body: 'Segunda sesión del ciclo Fintech Session, sobre blockchain e infraestructura financiera.' },
  { id: 'act-fs1', img: '/images/actividades/fintech-session-1-self-capital.jpg', day: '18', month: 'NOV', date: '18 Nov 2026', tag: 'Fintech Session 1', category: 'Conferencia', title: 'Charla con Andrés Alarcón, Self Capital', body: 'Primera sesión del ciclo Fintech Session, en la Facultad de Ciencias Económicas y Administrativas.', location: 'FACEA · UdeC' },
  { id: 'act-btg', img: '/images/actividades/btg-day.jpg', day: '29', month: 'OCT', date: '29 Oct 2026', tag: 'Visita', category: 'Conferencia', title: 'BTG Day', body: 'Panel con ejecutivos de BTG Pactual sobre el mundo de las inversiones.', location: 'Santiago' },
  { id: 'act-lse', img: '/images/actividades/lse-charla.jpg', day: '7', month: 'OCT', date: '7 Oct 2026', tag: 'Charla', category: 'Conferencia', title: 'London School of Economics', body: 'Charla sobre los programas de postgrado y el proceso de admisión a LSE.' },
]
// Las mismas actividades en formato de evento, para sumarlas a la lista de eventos realizados
export const ACTIVITY_EVENTS = ACTIVITIES.map((a) => ({
  id: a.id, day: a.day, month: a.month, name: a.title, time: '', location: a.location || '', format: 'Presencial',
  category: a.category, desc: a.body, image: a.img,
}))

// Hitos del club
export const MILESTONES = [
  { year: 'Jun 2026', title: 'Inicio del club', body: 'Comienza la organización de Finance Club en el Laboratorio de Finanzas de FACEA.' },
  { year: 'Jun 2026', title: 'Primera convocatoria', body: 'Se abre el primer proceso de postulación para nuevos miembros.' },
  { year: 'Jul 2026', title: 'Primeros partners', body: 'Se establecen las primeras alianzas del club con la industria.' },
  { year: 'Ago 2026', title: 'Primer viaje a Santiago', body: 'Primeras visitas a Bain & Company, Itaú y Bloomberg.' },
  { year: 'Ago 2026', title: 'Certificación BMC', body: 'Los miembros del club rinden la certificación Bloomberg Market Concepts.' },
  { year: 'Ago 2026', title: 'Charla de vinculación', body: 'Encuentro con estudiantes de primer y segundo año para presentar el club.' },
  { year: 'Oct 2026', title: 'CFA Research Challenge', body: 'El club participa en el CFA Institute Research Challenge.' },
  { year: 'Oct 2026', title: 'Bloomberg Challenge', body: 'Miembros del club compiten en el Bloomberg Challenge.' },
  { year: 'Nov 2026', title: 'Fintech Session 1', body: 'Primera charla del ciclo Fintech Session.' },
  { year: 'Dic 2026', title: 'Fintech Session 2', body: 'Segunda charla del ciclo Fintech Session.' },
]

// EJEMPLO: preguntas frecuentes. Ajusta las respuestas.
export const FAQ = [
  { q: '¿Quién puede postular al club?', a: 'Cualquier estudiante de la Universidad de Concepción interesado en mercados, finanzas o análisis cuantitativo. No es requisito estudiar en FACEA.' },
  { q: '¿Necesito experiencia previa en finanzas?', a: 'No. Valoramos el interés y las ganas de aprender. Durante el semestre hay talleres de formación para quienes recién comienzan.' },
  { q: '¿Cuánto tiempo requiere participar?', a: 'Una sesión semanal del club más el trabajo de tu equipo, unas 3 a 5 horas a la semana en total.' },
  { q: '¿Cuándo abren las postulaciones?', a: 'Abrimos convocatoria al inicio de cada semestre. Síguenos en Instagram y LinkedIn para enterarte de las fechas.' },
  { q: '¿Tiene costo ser miembro?', a: 'No. El club es una organización estudiantil sin fines de lucro.' },
]

/* ───────────────────────── Listas y filtros ───────────────────────── */

export const MEMBER_AREAS = ['Todos', 'Quantitative', 'Valuation', 'Trading', 'Research', 'Comunicaciones', 'Integrante']
export const isBoard = (m) => m.role !== 'Miembro' && m.role !== 'Miembro Honorario'

export const EVENT_CATEGORIES = ['Todos', 'Inscripción', 'Análisis', 'Taller', 'Conferencia', 'Competición']
const MONTH_ORDER = { ENE: 1, FEB: 2, MAR: 3, ABR: 4, MAY: 5, JUN: 6, JUL: 7, AGO: 8, SEP: 9, OCT: 10, NOV: 11, DIC: 12 }
const MONTH_NAMES = { ENE: 'enero', FEB: 'febrero', MAR: 'marzo', ABR: 'abril', MAY: 'mayo', JUN: 'junio', JUL: 'julio', AGO: 'agosto', SEP: 'septiembre', OCT: 'octubre', NOV: 'noviembre', DIC: 'diciembre' }
export const monthName = (m) => MONTH_NAMES[m] || m
// Foto para cada evento: la suya si existe; si no, una del club según el tema o la categoría
const EVENT_PHOTOS = [
  [/bain|consultor/i, '/images/galeria/bain-networking.webp'],
  [/certificaci|bmc/i, '/images/galeria/lab-finanzas-itau.webp'],
  [/bloomberg/i, '/images/galeria/bloomberg-terminal.jpg'],
  [/torneo|trading|xtb/i, '/images/galeria/fen-xtb-kickoff.webp'],
  [/btg/i, '/images/galeria/btg-day.webp'],
  [/lse|london/i, '/images/galeria/lse-charla.webp'],
  [/ita[uú]/i, '/images/galeria/itau-edificio.webp'],
  [/inscrip|postula/i, '/images/galeria/club-grupo.jpg'],
  [/vinculaci|estudiantes/i, '/images/galeria/directiva-lab-finanzas.webp'],
]
const CATEGORY_PHOTOS = { Conferencia: '/images/galeria/bain-santiago-charla.webp', Taller: '/images/galeria/directiva-lab-finanzas.webp', Competición: '/images/galeria/fen-xtb-kickoff.webp', Análisis: '/images/galeria/bloomberg-oficinas.webp', Inscripción: '/images/galeria/club-grupo.jpg' }
export const eventImage = (ev) =>
  ev.image || (EVENT_PHOTOS.find(([re]) => re.test(ev.name)) || [])[1] || CATEGORY_PHOTOS[ev.category] || '/images/galeria/santiago-viaje.webp'

export const byDate = (a, b) =>
  (MONTH_ORDER[a.month] ?? 99) - (MONTH_ORDER[b.month] ?? 99) || (parseInt(a.day) || 0) - (parseInt(b.day) || 0)

export const REPORT_AREAS = ['Todos', 'Research', 'Valuation', 'Quant', 'Trading']
// Áreas antiguas de la API → las cuatro áreas de Reports
const LEGACY_AREAS = { Macro: 'Research', 'Renta Fija': 'Research', ESG: 'Research', Equities: 'Valuation' }
export const reportArea = (a) => LEGACY_AREAS[a] || a


/* ───────────────────────── Mercados ───────────────────────── */

export const SYMBOL_GROUP = {
  IPSA: 'indices', 'S&P 500': 'indices', NASDAQ: 'indices', DAX: 'indices', 'IBEX 35': 'indices', BOVESPA: 'indices', VIX: 'indices',
  'USD/CLP': 'divisas', 'EUR/USD': 'divisas', 'BTC/USD': 'divisas',
  Oro: 'commodities', WTI: 'commodities', Cobre: 'commodities', ITUB: 'acciones',
}

// Valores de respaldo si la API no responde
export const FALLBACK_QUOTES = [
  { sym: 'IPSA', price: 6847, chg: 0.84, high: 6900, low: 6800 }, { sym: 'USD/CLP', price: 924.5, chg: -0.21, high: 929, low: 918 },
  { sym: 'S&P 500', price: 5482, chg: 0.37, high: 5501, low: 5460 }, { sym: 'NASDAQ', price: 19204, chg: 0.52, high: 19300, low: 19100 },
  { sym: 'DAX', price: 18920, chg: 0.52, high: 19000, low: 18840 }, { sym: 'IBEX 35', price: 11432, chg: 0.84, high: 11480, low: 11380 },
  { sym: 'EUR/USD', price: 1.0842, chg: -0.08, high: 1.088, low: 1.081 }, { sym: 'BTC/USD', price: 67840, chg: 2.11, high: 68500, low: 65900 },
  { sym: 'Oro', price: 2341, chg: -0.14, high: 2355, low: 2330 }, { sym: 'WTI', price: 78.42, chg: 1.02, high: 79.1, low: 77.8 },
  { sym: 'Cobre', price: 4.58, chg: 0.73, high: 4.62, low: 4.51 }, { sym: 'VIX', price: 14.23, chg: -0.31, high: 14.9, low: 13.8 },
]

export const fmtPrice = (price, sym) => {
  if (['EUR/USD', 'Cobre', 'VIX'].includes(sym)) return price.toFixed(2)
  if (price >= 1000) return price.toLocaleString('es-CL', { maximumFractionDigits: 1 })
  return price.toFixed(2)
}

/* ───────────────────────── Legal ───────────────────────── */

export const PRIVACY = [
  { title: '1. Sobre nosotros', text: 'Finance Club es una sociedad académica estudiantil de la Universidad de Concepción, sin fines de lucro, dedicada al estudio de las finanzas, los mercados de capital y la economía aplicada.' },
  { title: '2. Información que recolectamos', text: 'A través del formulario de contacto solicitamos nombre, correo electrónico, carrera, año académico y mensaje. No utilizamos cookies de seguimiento ni herramientas de analítica que identifiquen personalmente a los visitantes.' },
  { title: '3. Cómo usamos tu información', text: 'Los datos enviados se utilizan exclusivamente para responder tu solicitud, informarte sobre actividades del club y mantener una base interna de miembros. No compartimos ni transferimos tus datos a terceros.' },
  { title: '4. Almacenamiento y seguridad', text: 'Los mensajes se procesan a través de Formspree con cifrado TLS. La información de los miembros se almacena con acceso restringido a la directiva.' },
  { title: '5. Datos de mercados financieros', text: 'Las cotizaciones mostradas provienen de Yahoo Finance. Esta información tiene fines exclusivamente educativos y no constituye recomendación de inversión.' },
  { title: '6. Tus derechos (Ley 19.628)', text: 'Puedes solicitar acceso, rectificación o eliminación de tus datos en cualquier momento escribiendo a financeclub@udec.cl.' },
  { title: '7. Limitación de responsabilidad', text: 'El contenido publicado en este sitio es producido por estudiantes con fines académicos. No constituye asesoría financiera profesional ni opinión oficial de la Universidad de Concepción.' },
]
