import { TMDB_MAX_PAGE } from './constants.js'

/** Error de "no hay resultados" para poder distinguirlo en la UI. */
export class NoResultsError extends Error {
  constructor(message = 'No encontramos películas con esos filtros. Prueba aflojar alguno.') {
    super(message)
    this.name = 'NoResultsError'
    this.code = 'NO_RESULTS'
  }
}

/** Elige una página al azar dentro del rango válido de TMDB [1, min(total, 500)]. */
export function pickRandomPage(totalPages, rng = Math.random) {
  const capped = Math.min(Math.max(totalPages || 1, 1), TMDB_MAX_PAGE)
  return Math.floor(rng() * capped) + 1
}

/** Elige un elemento al azar de una lista (o null si está vacía). */
export function pickRandomItem(list, rng = Math.random) {
  if (!Array.isArray(list) || list.length === 0) return null
  return list[Math.floor(rng() * list.length)]
}

/**
 * Gira la ruleta: pide una página al azar del catálogo filtrado de TMDB y
 * devuelve una película al azar de esa página.
 *
 * @param {object}   opts
 * @param {object}   opts.filters   Filtros de la UI.
 * @param {Function} opts.discover  (filters, page) => Promise<respuesta discover TMDB>
 * @param {Function} [opts.rng]     Generador aleatorio (para tests).
 * @returns {Promise<object>} Película elegida.
 */
export async function spin({ filters, discover, rng = Math.random }) {
  const first = await discover(filters, 1)

  if (!first || (first.total_results ?? 0) === 0) {
    throw new NoResultsError()
  }

  const totalPages = Math.min(first.total_pages ?? 1, TMDB_MAX_PAGE)
  const page = totalPages > 1 ? pickRandomPage(totalPages, rng) : 1
  const pageData = page === 1 ? first : await discover(filters, page)

  const results = pageData?.results?.length ? pageData.results : first.results
  const picked = pickRandomItem(results, rng)

  if (!picked) throw new NoResultsError()
  return picked
}
