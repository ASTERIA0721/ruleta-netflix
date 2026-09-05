import { LANGUAGES, REGIONS, YEARS } from '../lib/constants.js'

/**
 * Panel de filtros de la ruleta.
 *
 * @param {object}   props
 * @param {Array}    props.genres        Catálogo de géneros de TMDB [{id, name}].
 * @param {object}   props.filters       Estado actual de filtros.
 * @param {Function} props.onChange      (patch) => void
 * @param {Function} props.onReset       () => void
 * @param {boolean}  props.disabled      Deshabilita el panel (durante el giro).
 */
export default function FiltersPanel({ genres, filters, onChange, onReset, disabled }) {
  const allGenres = filters.genres.length === 0

  function toggleGenre(id) {
    const set = new Set(filters.genres)
    set.has(id) ? set.delete(id) : set.add(id)
    onChange({ genres: [...set] })
  }

  return (
    <form className="filters glass" onSubmit={(e) => e.preventDefault()}>
      <div className="filters__head">
        <h2>Filtros</h2>
        <button type="button" className="link-btn" onClick={onReset} disabled={disabled}>
          Limpiar
        </button>
      </div>

      {/* Géneros */}
      <fieldset className="field" disabled={disabled}>
        <legend>
          Géneros{' '}
          <span className="field__hint">
            {allGenres
              ? 'todos'
              : `${filters.genres.length} seleccionado${filters.genres.length === 1 ? '' : 's'}`}
          </span>
        </legend>

        <div className="checklist">
          {genres.map((g) => (
            <label key={g.id} className="check">
              <input
                type="checkbox"
                checked={filters.genres.includes(g.id)}
                onChange={() => toggleGenre(g.id)}
              />
              <span>{g.name}</span>
            </label>
          ))}
        </div>

        {allGenres ? (
          <p className="field__note">Sin marcar ninguno = cualquier género.</p>
        ) : (
          <button
            type="button"
            className="link-btn link-btn--left"
            onClick={() => onChange({ genres: [] })}
          >
            Quitar selección
          </button>
        )}
      </fieldset>

      {/* Rango de años */}
      <fieldset className="field" disabled={disabled}>
        <legend>Años</legend>
        <div className="row">
          <label className="row__item">
            <span>Desde</span>
            <select
              value={filters.yearFrom}
              onChange={(e) => onChange({ yearFrom: e.target.value })}
            >
              <option value="">—</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
          <label className="row__item">
            <span>Hasta</span>
            <select
              value={filters.yearTo}
              onChange={(e) => onChange({ yearTo: e.target.value })}
            >
              <option value="">—</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        </div>
      </fieldset>

      {/* Calificación mínima */}
      <fieldset className="field" disabled={disabled}>
        <legend>
          Calificación mínima{' '}
          <span className="field__hint">
            {filters.minRating > 0 ? `★ ${filters.minRating.toFixed(1)}` : 'cualquiera'}
          </span>
        </legend>
        <input
          type="range"
          min="0"
          max="9"
          step="0.5"
          value={filters.minRating}
          onChange={(e) => onChange({ minRating: Number(e.target.value) })}
        />
      </fieldset>

      {/* Idioma original */}
      <fieldset className="field" disabled={disabled}>
        <legend>Idioma original</legend>
        <select
          value={filters.language}
          onChange={(e) => onChange({ language: e.target.value })}
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
      </fieldset>

      {/* Duración */}
      <fieldset className="field" disabled={disabled}>
        <legend>Duración (minutos)</legend>
        <div className="row">
          <label className="row__item">
            <span>Mín</span>
            <input
              type="number"
              min="0"
              max="500"
              placeholder="60"
              value={filters.runtimeMin}
              onChange={(e) => onChange({ runtimeMin: e.target.value })}
            />
          </label>
          <label className="row__item">
            <span>Máx</span>
            <input
              type="number"
              min="0"
              max="500"
              placeholder="180"
              value={filters.runtimeMax}
              onChange={(e) => onChange({ runtimeMax: e.target.value })}
            />
          </label>
        </div>
      </fieldset>

      {/* Región de Netflix */}
      <fieldset className="field" disabled={disabled}>
        <legend>
          Catálogo de Netflix en <span className="field__hint">región</span>
        </legend>
        <select
          value={filters.region}
          onChange={(e) => onChange({ region: e.target.value })}
        >
          {REGIONS.map((r) => (
            <option key={r.code} value={r.code}>
              {r.label}
            </option>
          ))}
        </select>
      </fieldset>
    </form>
  )
}
