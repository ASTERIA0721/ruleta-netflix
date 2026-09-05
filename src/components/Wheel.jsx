import { useState } from 'react'

const COLORS = ['#e50914', '#ff6a9c', '#7c8bff', '#00c2a8', '#ffb020', '#9b6cff', '#4cc9f0', '#f15bb5']

/**
 * Ruleta decorativa. Al pulsar "Girar" rota un número aleatorio de vueltas y
 * dispara `onSpin()`. El resultado real lo decide `useRoulette` (película al
 * azar del catálogo filtrado de TMDB).
 */
export default function Wheel({ onSpin, spinning, disabled }) {
  const [angle, setAngle] = useState(0)

  function handleClick() {
    if (spinning || disabled) return
    const extraTurns = 6 + Math.floor(Math.random() * 6)
    const extraDeg = Math.floor(Math.random() * 360)
    setAngle((a) => a + extraTurns * 360 + extraDeg)
    onSpin()
  }

  const gradient = COLORS.map((c, i) => {
    const from = (i * 100) / COLORS.length
    const to = ((i + 1) * 100) / COLORS.length
    return `${c} ${from}% ${to}%`
  }).join(', ')

  return (
    <div className="wheel-wrap">
      <div className="wheel-pointer" aria-hidden="true" />
      <div
        className="wheel"
        style={{
          transform: `rotate(${angle}deg)`,
          background: `conic-gradient(${gradient})`,
        }}
      >
        <div className="wheel__hub">🎬</div>
      </div>
      <button
        type="button"
        className="spin-btn"
        onClick={handleClick}
        disabled={spinning || disabled}
      >
        {spinning ? 'Buscando en Netflix…' : '¡Girar!'}
      </button>
    </div>
  )
}
