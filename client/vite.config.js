import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { SEO, SITE_URL } from './src/seo.js'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Genera un HTML por página (club/index.html, eventos/index.html…) con su propio título, descripción
// y etiqueta canónica, para que Google indexe cada ruta por separado y no como copia del inicio.
function pageHtml() {
  return {
    name: 'page-html',
    enforce: 'post',
    generateBundle(_, bundle) {
      const base = bundle['index.html']?.source
      if (typeof base !== 'string') return
      for (const [route, { title, description }] of Object.entries(SEO)) {
        if (route === '/') continue
        const url = `${SITE_URL}${route}`
        const html = base
          .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
          .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
          .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
          .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
          .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`)
          .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(title)}`)
          .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(description)}`)
        this.emitFile({ type: 'asset', fileName: `${route.slice(1)}/index.html`, source: html })
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), pageHtml()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      }
    }
  }
})
