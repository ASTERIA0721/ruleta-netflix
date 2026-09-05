import { useCallback, useEffect, useState } from 'react'
import { getGenres, discoverMovies, getMovieDetails } from '../lib/tmdb.js'
import { spin } from '../lib/roulette.js'

export const DEFAULT_FILTERS = {
  genres: [],
  yearFrom: '',
  yearTo: '',
  minRating: 0,
  language: '',
  runtimeMin: '',
  runtimeMax: '',
  region: 'CO',
}

/** Duración mínima del giro para que la animación se vea (ms). */
const MIN_SPIN_MS = 2400

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Estado y acciones de la ruleta: catálogo de géneros, filtros, giro y resultado.
 * status: 'idle' | 'loading-genres' | 'spinning' | 'done' | 'error'
 */
export function useRoulette() {
  const [genres, setGenres] = useState([])
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [status, setStatus] = useState('loading-genres')
  const [movie, setMovie] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    getGenres()
      .then((list) => {
        if (cancelled) return
        setGenres(list)
        setStatus('idle')
      })
      .catch((err) => {
        if (cancelled) return
        setError(err.message)
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const updateFilters = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }))
  }, [])

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), [])

  const doSpin = useCallback(async () => {
    setStatus('spinning')
    setError(null)
    setMovie(null)

    const minDelay = wait(MIN_SPIN_MS)
    try {
      const picked = await spin({ filters, discover: discoverMovies })
      const detailed = await getMovieDetails(picked.id).catch(() => picked)
      await minDelay
      setMovie(detailed)
      setStatus('done')
    } catch (err) {
      await minDelay
      setError(err.message)
      setStatus('error')
    }
  }, [filters])

  return {
    genres,
    filters,
    updateFilters,
    resetFilters,
    status,
    movie,
    error,
    doSpin,
    isSpinning: status === 'spinning',
  }
}
