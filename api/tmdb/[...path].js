/**
 * Proxy serverless para la API de TMDB (Vercel Function, runtime Node).
 *
 * El frontend llama a `/api/tmdb/<ruta-tmdb>?<params>` y esta función:
 *   1. Valida la ruta contra una allowlist.
 *   2. Reenvía la petición a https://api.themoviedb.org/3/<ruta-tmdb>.
 *   3. Añade `api_key` desde la variable de entorno del servidor.
 *
 * Así la API key nunca se expone en el navegador ni en el bundle.
 */

const TMDB_BASE = 'https://api.themoviedb.org/3'

const ALLOWED_PATHS = [
  /^discover\/movie$/,
  /^genre\/movie\/list$/,
  /^movie\/\d+$/,
  /^configuration$/,
  /^watch\/providers\/movie$/,
]

export default async function handler(req, res) {
  const apiKey = process.env.TMDB_API_KEY

  if (!apiKey) {
    return res.status(500).json({
      error:
        'Falta la variable de entorno TMDB_API_KEY en el servidor. ' +
        'Configúrala en Vercel (Settings -> Environment Variables) o en .env.local para desarrollo.',
    })
  }

  const segments = Array.isArray(req.query.path)
    ? req.query.path
    : [req.query.path].filter(Boolean)
  const tmdbPath = segments.join('/')

  if (!ALLOWED_PATHS.some((re) => re.test(tmdbPath))) {
    return res.status(400).json({ error: `Ruta de TMDB no permitida: "${tmdbPath}"` })
  }

  const url = new URL(`${TMDB_BASE}/${tmdbPath}`)
  for (const [key, value] of Object.entries(req.query)) {
    if (key === 'path') continue
    if (Array.isArray(value)) {
      value.forEach((v) => url.searchParams.append(key, v))
    } else if (value != null) {
      url.searchParams.set(key, value)
    }
  }
  url.searchParams.set('api_key', apiKey)

  try {
    const tmdbRes = await fetch(url, { headers: { Accept: 'application/json' } })
    const body = await tmdbRes.text()

    res.status(tmdbRes.status)
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600')
    return res.send(body)
  } catch (err) {
    return res.status(502).json({
      error: 'No se pudo contactar con TMDB.',
      detail: String(err?.message ?? err),
    })
  }
}
