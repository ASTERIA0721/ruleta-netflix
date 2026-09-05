import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * En desarrollo (`npm run dev`) Vite hace de proxy hacia la API de TMDB y
 * añade la `TMDB_API_KEY` desde `.env.local`, replicando lo que en producción
 * hace la Vercel Function de `api/tmdb`. Así el frontend siempre llama a
 * `/api/tmdb/...` y la key nunca llega al navegador ni al bundle.
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiKey = env.TMDB_API_KEY ?? ''

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api/tmdb': {
          target: 'https://api.themoviedb.org',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/tmdb/, '/3'),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              const hasQuery = proxyReq.path.includes('?')
              proxyReq.path += `${hasQuery ? '&' : '?'}api_key=${apiKey}`
            })
          },
        },
      },
    },
  }
})
