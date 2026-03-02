export default function Tile({ tile, onClick, gameState }) {
  const { revealed, hasMine } = tile
  const idle = gameState === 'idle'
  const playing = gameState === 'playing'
  const clickable = playing && !revealed

  let stateClass = ''
  if (revealed && hasMine) stateClass = 'tile-mine'
  else if (revealed && !hasMine) stateClass = 'tile-safe'
  else if (!revealed && gameState === 'lost') stateClass = 'tile-hidden-mine'

  return (
    <button
      className={`tile ${stateClass} ${revealed ? 'tile-revealed' : ''}`}
      onClick={() => clickable && onClick(tile.id)}
      disabled={!clickable}
      style={{ cursor: clickable ? 'pointer' : 'default' }}
    >
      <div className="tile-inner">
        {revealed && hasMine && (
          <svg viewBox="0 0 32 32" className="tile-icon" fill="none">
            <circle cx="16" cy="16" r="9" fill="#e84057" />
            <circle cx="16" cy="16" r="6" fill="#c0192e" />
            {/* spike lines */}
            {[0,45,90,135].map(deg => (
              <line key={deg}
                x1="16" y1="16"
                x2={16 + 12 * Math.cos(deg * Math.PI / 180)}
                y2={16 + 12 * Math.sin(deg * Math.PI / 180)}
                stroke="#e84057" strokeWidth="2.5" strokeLinecap="round"
              />
            ))}
            <circle cx="13" cy="13" r="1.5" fill="rgba(255,255,255,0.4)" />
          </svg>
        )}
        {revealed && !hasMine && (
          <svg viewBox="0 0 32 32" className="tile-icon" fill="none">
            {/* Diamond gem shape */}
            <polygon points="16,4 28,14 16,28 4,14" fill="#00c74d" opacity="0.9" />
            <polygon points="16,4 28,14 16,28 4,14" fill="url(#gemGrad)" />
            <polygon points="16,4 22,14 16,28 10,14" fill="rgba(255,255,255,0.15)" />
            <polygon points="16,4 28,14 22,14" fill="rgba(255,255,255,0.3)" />
            <defs>
              <linearGradient id="gemGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#00e05a" />
                <stop offset="100%" stopColor="#00a03a" />
              </linearGradient>
            </defs>
          </svg>
        )}
      </div>
    </button>
  )
}
