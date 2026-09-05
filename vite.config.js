import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { tmdbMiddleware } from './server/tmdbProxy.js'

/**
 * En dev y en `vite preview`, este plugin resuelve `/api/tmdb` con la misma
 * lógica que la Vercel Function de producción (`api/tmdb.js`), leyendo la
 * `TMDB_API_KEY` de `.env.local`. La key nunca llega al navegador.
 */
function tmdbProxyPlugin(apiKey) {
  // No devolver el resultado de `.use()`: Vite interpretaría un valor de
  // retorno de `configureServer` como hook "post" y lo invocaría como función.
  const mount = (server) => {
    server.middlewares.use('/api/tmdb', tmdbMiddleware(apiKey))
  }
  return {
    name: 'tmdb-proxy',
    configureServer: mount,
    configurePreviewServer: mount,
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tmdbProxyPlugin(env.TMDB_API_KEY)],
  }
})
