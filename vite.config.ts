import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { REGIONS, REGION_IDS } from './src/data/regions'
import { API_MODEL } from './src/services/weather'

const UA = 'kite-spots-ch/0.1 (local dev app)'

/**
 * Publie `spots.json` à côté du site : zones, spots et modèles de vent, lus par le widget
 * Scriptable (widget/kitespots.js) pour rester synchronisé avec l'app sans copier les données.
 */
function spotsJson(): Plugin {
  const data = () =>
    JSON.stringify({
      version: 1,
      regions: Object.fromEntries(
        REGION_IDS.map((id) => {
          const r = REGIONS[id]
          const api = (m: keyof typeof API_MODEL | 'auto') => (m === 'auto' ? 'best_match' : API_MODEL[m])
          return [
            id,
            {
              name: r.name,
              flag: r.flag,
              timezone: r.timezone,
              models: { main: r.models.main.map(api), alt: r.models.alt.map(api) },
              spots: r.spots.map((s) => ({ id: s.id, name: s.name, lat: s.lat, lon: s.lon, directions: s.directions, level: s.level })),
            },
          ]
        }),
      ),
    })
  return {
    name: 'spots-json',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'spots.json', source: data() })
    },
    configureServer(server) {
      server.middlewares.use('/spots.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json')
        res.end(data())
      })
    },
  }
}

// Les APIs de routage, géocodage et température des lacs ne renvoient pas toutes
// les en-têtes CORS : on passe par le proxy du serveur de dev.
export default defineConfig(({ command, isPreview }) => ({
  // Le build est publié sur GitHub Pages sous https://amaupllx.github.io/kite-spots/
  // (même chemin pour `vite preview`, qui sert ce build).
  base: command === 'build' || isPreview ? '/kite-spots/' : '/',
  plugins: [react(), spotsJson()],
  server: {
    port: 5173,
    proxy: {
      '/api/osrm': {
        target: 'https://router.project-osrm.org',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/osrm/, ''),
      },
      '/api/geocode': {
        target: 'https://nominatim.openstreetmap.org',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/geocode/, ''),
        headers: { 'User-Agent': UA },
      },
      '/api/alplakes': {
        target: 'https://alplakes-api.eawag.ch',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/alplakes/, ''),
      },
      // API interne non documentée de Windguru (usage personnel, local) : elle attend un Referer windguru.cz.
      '/api/windguru': {
        target: 'https://www.windguru.net',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/windguru/, ''),
        headers: { Referer: 'https://www.windguru.cz/' },
      },
    },
  },
}))
