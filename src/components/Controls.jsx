export default function Controls({
  balance, betAmount, setBetAmount,
  mineCount, setMineCount,
  gameState, multiplier, cashoutValue,
  safeRevealed, profit, message,
  startGame, cashout, reset, reloadBalance,
}) {
  const playing = gameState === 'playing'
  const ended = gameState === 'won' || gameState === 'lost'

  const setBet = (val) => {
    const n = parseFloat(val)
    if (!isNaN(n) && n > 0) setBetAmount(Math.min(n, balance))
  }

  const halfBet = () => setBetAmount(v => Math.max(1, +(v / 2).toFixed(2)))
  const doubleBet = () => setBetAmount(v => Math.min(+(v * 2).toFixed(2), balance))

  return (
    <div className="controls">
      {/* Balance */}
      <div className="balance-display">
        <span className="label">Balance</span>
        <span className="balance-value">
          {balance.toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="coin">⬡</span>
        </span>
        {!playing && (
          <button className="reload-btn" onClick={reloadBalance} title="Reset balance to 1,000">
            ↺ Reload
          </button>
        )}
      </div>

      <div className="divider" />

      {/* Bet amount */}
      <div className="control-group">
        <label className="label">Bet Amount</label>
        <div className="bet-row">
          <button className="bet-modifier" onClick={halfBet} disabled={playing}>½</button>
          <input
            className="bet-input"
            type="number"
            min="1"
            step="1"
            value={betAmount}
            onChange={e => setBet(e.target.value)}
            disabled={playing}
          />
          <button className="bet-modifier" onClick={doubleBet} disabled={playing}>2×</button>
        </div>
      </div>

      {/* Mine count */}
      <div className="control-group">
        <label className="label">Mines <span className="mine-count-val">{mineCount}</span></label>
        <input
          className="mine-slider"
          type="range"
          min="1"
          max="24"
          value={mineCount}
          onChange={e => setMineCount(Number(e.target.value))}
          disabled={playing}
        />
        <div className="slider-labels">
          <span>1</span><span>24</span>
        </div>
      </div>

      <div className="divider" />

      {/* Multiplier */}
      {playing && safeRevealed > 0 && (
        <div className="multiplier-display">
          <span className="label">Total profit on cashout</span>
          <div className="multiplier-row">
            <span className="multiplier-value">{multiplier.toFixed(2)}×</span>
            <span className="cashout-amount">+{(cashoutValue - betAmount).toFixed(2)}</span>
          </div>
        </div>
      )}

      {/* Result + taunt/compliment */}
      {ended && (
        <>
          <div className={`result-display ${gameState === 'won' ? 'result-win' : 'result-loss'}`}>
            {gameState === 'won' ? '✓ Cashed Out' : '✗ Mine Hit'}
            <span className="result-amount">{profit >= 0 ? '+' : ''}{profit.toFixed(2)}</span>
          </div>
          {message && (
            <p className={`taunt-msg ${gameState === 'won' ? 'taunt-win' : 'taunt-loss'}`}>
              "{message}"
            </p>
          )}
        </>
      )}

      {/* Action button */}
      {gameState === 'idle' && (
        <button className="action-btn btn-bet" onClick={startGame} disabled={betAmount > balance}>
          Bet
        </button>
      )}
      {playing && (
        <button
          className={`action-btn btn-cashout ${safeRevealed === 0 ? 'btn-cashout-disabled' : ''}`}
          onClick={cashout}
          disabled={safeRevealed === 0}
        >
          {safeRevealed === 0 ? 'Reveal a tile first' : `Cash Out — ${cashoutValue.toFixed(2)}`}
        </button>
      )}
      {ended && (
        <button className="action-btn btn-bet" onClick={reset}>
          Play Again
        </button>
      )}
    </div>
  )
}
