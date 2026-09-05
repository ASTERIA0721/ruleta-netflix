/**
 * Aviso de error, descartable.
 *
 * @param {object}   props
 * @param {string}   props.message
 * @param {Function} [props.onDismiss]
 */
export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null
  return (
    <div className="error-banner glass" role="alert">
      <span>⚠️ {message}</span>
      {onDismiss ? (
        <button type="button" className="link-btn" onClick={onDismiss} aria-label="Cerrar aviso">
          ✕
        </button>
      ) : null}
    </div>
  )
}
