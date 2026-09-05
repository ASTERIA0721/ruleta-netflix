/** ID del proveedor "Netflix" en TMDB / JustWatch. */
export const NETFLIX_PROVIDER_ID = 8

/** TMDB nunca devuelve más de 500 páginas en `discover`. */
export const TMDB_MAX_PAGE = 500

/** Idioma de los textos (títulos, sinopsis) que pedimos a TMDB. */
export const TMDB_LANGUAGE = 'es-ES'

/** Base para las imágenes de TMDB. */
export const IMAGE_BASE = 'https://image.tmdb.org/t/p'

export const REGIONS = [
  { code: 'CO', label: 'Colombia' },
  { code: 'MX', label: 'México' },
  { code: 'AR', label: 'Argentina' },
  { code: 'CL', label: 'Chile' },
  { code: 'ES', label: 'España' },
  { code: 'US', label: 'Estados Unidos' },
]

export const LANGUAGES = [
  { code: '', label: 'Cualquiera' },
  { code: 'es', label: 'Español' },
  { code: 'en', label: 'Inglés' },
  { code: 'ko', label: 'Coreano' },
  { code: 'ja', label: 'Japonés' },
  { code: 'fr', label: 'Francés' },
  { code: 'de', label: 'Alemán' },
  { code: 'it', label: 'Italiano' },
  { code: 'pt', label: 'Portugués' },
  { code: 'hi', label: 'Hindi' },
]

const CURRENT_YEAR = new Date().getFullYear()
export const MIN_YEAR = 1950
export const MAX_YEAR = CURRENT_YEAR
export const YEARS = Array.from(
  { length: MAX_YEAR - MIN_YEAR + 1 },
  (_, i) => MAX_YEAR - i,
)
