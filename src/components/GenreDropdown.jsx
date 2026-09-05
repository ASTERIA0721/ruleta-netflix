import { useEffect, useRef, useState } from 'react'

/**
 * Desplegable de géneros con casillas de verificación (multi-selección).
 * Se cierra al hacer clic fuera o con Escape.
 *
 * @param {object}   props
 * @param {Array}    props.genres    Catálogo [{id, name}].
 * @param {number[]} props.selected  IDs seleccionados.
 * @param {Function} props.onChange  (ids: number[]) => void
 * @param {boolean}  props.disabled
 */
export default function GenreDropdown({ genres, selected, onChange, disabled }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return
    function onPointerDown(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  function toggle(id) {
    const set = new Set(selected)
    set.has(id) ? set.delete(id) : set.add(id)
    onChange([...set])
  }

  const summary =
    selected.length === 0
      ? 'Todos los géneros'
      : genres
          .filter((g) => selected.includes(g.id))
          .map((g) => g.name)
          .join(', ')

  return (
    <div className={`dropdown ${open ? 'dropdown--open' : ''}`} ref={rootRef}>
      <button
        type="button"
        className="dropdown__trigger"
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="dropdown__summary">{summary}</span>
        <span className="dropdown__chevron" aria-hidden="true">
          ▾
        </span>
      </button>

      {open ? (
        <div className="dropdown__panel" role="listbox" aria-multiselectable="true">
          <div className="dropdown__actions">
            <span className="field__hint">
              {selected.length
                ? `${selected.length} seleccionado${selected.length === 1 ? '' : 's'}`
                : 'Sin marcar = todos los géneros'}
            </span>
            {selected.length ? (
              <button type="button" className="link-btn" onClick={() => onChange([])}>
                Limpiar
              </button>
            ) : null}
          </div>

          <div className="dropdown__list">
            {genres.map((g) => (
              <label
                key={g.id}
                className="check"
                role="option"
                aria-selected={selected.includes(g.id)}
              >
                <input
                  type="checkbox"
                  checked={selected.includes(g.id)}
                  onChange={() => toggle(g.id)}
                />
                <span>{g.name}</span>
              </label>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
