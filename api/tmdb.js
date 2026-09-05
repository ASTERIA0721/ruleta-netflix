import { proxyTmdb } from '../server/tmdbProxy.js'

/**
 * Vercel Function — proxy a TMDB.
 *
 * El frontend llama a `/api/tmdb?path=<ruta-tmdb>&<params>` y esta función
 * añade `api_key` desde la variable de entorno del servidor. Así la key nunca
 * se expone en el navegador ni en el bundle.
 */
export default async function handler(req, res) {
  const { searchParams } = new URL(req.url, 'http://localhost')

  const { status, body, contentType } = await proxyTmdb(
    searchParams.get('path'),
    searchParams,
    process.env.TMDB_API_KEY,
  )

  res.status(status)
  res.setHeader('Content-Type', contentType)
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600')
  res.send(body)
}
