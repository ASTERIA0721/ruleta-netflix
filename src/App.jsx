import { useRoulette } from './hooks/useRoulette.js'
import FiltersPanel from './components/FiltersPanel.jsx'
import Wheel from './components/Wheel.jsx'
import MovieResult from './components/MovieResult.jsx'
import ErrorBanner from './components/ErrorBanner.jsx'

export default function App() {
  const {
    genres,
    filters,
    updateFilters,
    resetFilters,
    status,
    movie,
    error,
    doSpin,
    isSpinning,
  } = useRoulette()

  const loadingGenres = status === 'loading-genres'
  const genresFailed = status === 'error' && genres.length === 0

  return (
    <div className="app">
      <header className="app__header">
        <h1>
          Ruleta <span className="brand">Netflix</span> 🎬
        </h1>
        <p>¿No sabes qué ver? Filtra, gira y deja que la suerte elija por ti.</p>
      </header>

      {genresFailed ? (
        <ErrorBanner message={error} />
      ) : (
        <main className="app__grid">
          <FiltersPanel
            genres={genres}
            filters={filters}
            onChange={updateFilters}
            onReset={resetFilters}
            disabled={isSpinning || loadingGenres}
          />

          <section className="stage">
            <Wheel onSpin={doSpin} spinning={isSpinning} disabled={loadingGenres} />

            {status === 'error' && error ? (
              <ErrorBanner message={error} />
            ) : null}

            {status === 'done' && movie ? (
              <MovieResult movie={movie} onAgain={doSpin} />
            ) : null}

            {status === 'idle' ? (
              <p className="stage__hint glass">
                Ajusta los filtros y pulsa <strong>¡Girar!</strong> para descubrir tu
                próxima película.
              </p>
            ) : null}

            {loadingGenres ? (
              <p className="stage__hint glass">Cargando géneros…</p>
            ) : null}
          </section>
        </main>
      )}

      <footer className="app__footer">
        <p>
          Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB.
          Datos y pósters © The Movie Database.
        </p>
        <p>Proyecto personal. No afiliado a Netflix.</p>
      </footer>
    </div>
  )
}
