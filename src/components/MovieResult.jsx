import { imageUrl } from '../lib/tmdb.js'

function year(dateStr) {
  return dateStr ? dateStr.slice(0, 4) : '—'
}

function runtime(min) {
  if (!min) return null
  const h = Math.floor(min / 60)
  const m = min % 60
  return h ? `${h} h ${m} min` : `${m} min`
}

/**
 * Tarjeta con la película elegida por la ruleta.
 *
 * @param {object}   props
 * @param {object}   props.movie   Película (respuesta de TMDB, idealmente con detalles).
 * @param {Function} props.onAgain () => void  Volver a girar.
 */
export default function MovieResult({ movie, onAgain }) {
  const poster = imageUrl(movie.poster_path, 'w500')
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null
  const genreNames = (movie.genres ?? []).map((g) => g.name)
  const netflixSearch = `https://www.netflix.com/search?q=${encodeURIComponent(movie.title ?? '')}`
  const tmdbUrl = `https://www.themoviedb.org/movie/${movie.id}`

  return (
    <article className="result glass">
      <div className="result__poster">
        {poster ? (
          <img src={poster} alt={`Póster de ${movie.title}`} loading="lazy" />
        ) : (
          <div className="result__poster--empty">Sin póster</div>
        )}
      </div>

      <div className="result__body">
        <h2 className="result__title">
          {movie.title}
          <span className="result__year"> ({year(movie.release_date)})</span>
        </h2>

        {movie.tagline ? <p className="result__tagline">“{movie.tagline}”</p> : null}

        <ul className="result__meta">
          {rating ? <li className="badge badge--rating">★ {rating}</li> : null}
          {runtime(movie.runtime) ? <li className="badge">{runtime(movie.runtime)}</li> : null}
          {movie.original_language ? (
            <li className="badge">{movie.original_language.toUpperCase()}</li>
          ) : null}
        </ul>

        {genreNames.length ? (
          <p className="result__genres">{genreNames.join(' · ')}</p>
        ) : null}

        <p className="result__overview">
          {movie.overview || 'Sin sinopsis disponible en español.'}
        </p>

        <div className="result__actions">
          <a
            className="btn btn--primary"
            href={netflixSearch}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ver en Netflix
          </a>
          <a className="btn" href={tmdbUrl} target="_blank" rel="noopener noreferrer">
            Ficha en TMDB
          </a>
          <button type="button" className="btn btn--ghost" onClick={onAgain}>
            Girar de nuevo
          </button>
        </div>
      </div>
    </article>
  )
}
