/**
 * Lógica del proxy a TMDB, compartida por:
 *   - la Vercel Function `api/tmdb.js` (producción)
 *   - el plugin de Vite en `vite.config.js` (dev y preview)
 *
 * Recibe la ruta de TMDB y los params del cliente, valida contra una
 * allowlist, añade `api_key` y devuelve la respuesta cruda de TMDB.
 * No usa APIs de navegador: es Node puro.
 */

const TMDB_BASE = 'https://api.themoviedb.org/3'
const JSON_CT = 'application/json; charset=utf-8'

const ALLOWED_PATHS = [
  /^discover\/movie$/,
  /^genre\/movie\/list$/,
  /^movie\/\d+$/,
  /^configuration$/,
  /^watch\/providers\/movie$/,
]

function jsonResult(status, obj) {
  return { status, body: JSON.stringify(obj), contentType: JSON_CT }
}

/**
 * @param {string|null} tmdbPath        p.ej. "genre/movie/list"
 * @param {URLSearchParams} searchParams params del cliente (incluye `path`, se ignora)
 * @param {string|undefined} apiKey     process.env.TMDB_API_KEY
 * @returns {Promise<{status:number, body:string, contentType:string}>}
 */
export async function proxyTmdb(tmdbPath, searchParams, apiKey) {
  if (!apiKey) {
    return jsonResult(500, {
      error:
        'Falta la variable de entorno TMDB_API_KEY. Configúrala en .env.local ' +
        '(desarrollo) o en Vercel → Settings → Environment Variables.',
    })
  }

  if (!tmdbPath || !ALLOWED_PATHS.some((re) => re.test(tmdbPath))) {
    return jsonResult(400, { error: `Ruta de TMDB no permitida: "${tmdbPath ?? ''}"` })
  }

  const url = new URL(`${TMDB_BASE}/${tmdbPath}`)
  for (const [key, value] of searchParams) {
    if (key === 'path') continue
    url.searchParams.append(key, value)
  }
  url.searchParams.set('api_key', apiKey)

  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } })
    return {
      status: res.status,
      body: await res.text(),
      contentType: res.headers.get('content-type') || JSON_CT,
    }
  } catch (err) {
    return jsonResult(502, {
      error: 'No se pudo contactar con TMDB.',
      detail: String(err?.message ?? err),
    })
  }
}

/** Middleware Node (Vite dev/preview) que resuelve `/api/tmdb`. */
export function tmdbMiddleware(apiKey) {
  return async (req, res) => {
    const parsed = new URL(req.url, 'http://localhost')
    const result = await proxyTmdb(parsed.searchParams.get('path'), parsed.searchParams, apiKey)
    res.statusCode = result.status
    res.setHeader('Content-Type', result.contentType)
    res.end(result.body)
  }
}
