import { useState, useCallback } from 'react'

const GRID_SIZE = 25

// Multiplier after k safe reveals with n mines on 25 tiles
// = product of (safe tiles left / total tiles left) for each step, inverted
function calcMultiplier(mineCount, safeRevealed) {
  if (safeRevealed === 0) return 1
  let prob = 1
  for (let i = 0; i < safeRevealed; i++) {
    const safe = GRID_SIZE - mineCount - i
    const total = GRID_SIZE - i
    prob *= safe / total
  }
  return Math.round((1 / prob) * 100) / 100
}

function placeMines(count) {
  const positions = new Set()
  while (positions.size < count) {
    positions.add(Math.floor(Math.random() * GRID_SIZE))
  }
  return positions
}

function buildBoard(minePositions) {
  return Array.from({ length: GRID_SIZE }, (_, i) => ({
    id: i,
    hasMine: minePositions.has(i),
    revealed: false,
  }))
}

const INITIAL_BALANCE = 1000

const TAUNTS = [
  "Did you forget mines explode?",
  "Incredible. You found the mine.",
  "Bold strategy. Didn't work.",
  "That tile had 'mine' written all over it.",
  "Peak performance right there.",
  "Statistically speaking, that was avoidable.",
  "You played yourself.",
  "The mine was always going to win.",
  "Not your day. Or maybe it is and this is the highlight.",
  "A true pioneer of losing.",
  "Somewhere, a mine is laughing.",
  "You had one job.",
]

const SARCASTIC_WINS = [
  "Wow. You cashed out. Groundbreaking.",
  "Truly, a legend of our time.",
  "You survived. We're all very proud.",
  "A champion walks among us.",
  "You're basically a professional now.",
  "The mines never stood a chance. (They did.)",
  "Against all odds. Well, not all odds. You barely revealed anything.",
  "Retirement is on the table with those earnings.",
  "Stunning. Absolutely stunning.",
  "History will remember this moment.",
  "You may add 'mines survivor' to your resume.",
]

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

export function useGame() {
  const [balance, setBalance] = useState(INITIAL_BALANCE)
  const [betAmount, setBetAmount] = useState(10)
  const [mineCount, setMineCount] = useState(3)
  const [board, setBoard] = useState(null)
  const [gameState, setGameState] = useState('idle') // idle | playing | won | lost
  const [safeRevealed, setSafeRevealed] = useState(0)
  const [profit, setProfit] = useState(0)
  const [message, setMessage] = useState('')

  const multiplier = calcMultiplier(mineCount, safeRevealed)
  const cashoutValue = +(betAmount * multiplier).toFixed(2)

  const startGame = useCallback(() => {
    const bet = Math.min(betAmount, balance)
    if (bet <= 0) return
    const mines = placeMines(mineCount)
    setBoard(buildBoard(mines))
    setBalance(b => +(b - bet).toFixed(2))
    setSafeRevealed(0)
    setProfit(0)
    setGameState('playing')
  }, [betAmount, mineCount, balance])

  const revealTile = useCallback((id) => {
    if (gameState !== 'playing') return

    setBoard(prev => {
      const tile = prev[id]
      if (tile.revealed) return prev

      const next = prev.map(t => t.id === id ? { ...t, revealed: true } : t)

      if (tile.hasMine) {
        // Reveal all mines
        const exposed = next.map(t => t.hasMine ? { ...t, revealed: true } : t)
        setGameState('lost')
        setProfit(-betAmount)
        setMessage(pick(TAUNTS))
        return exposed
      }

      const newSafeCount = safeRevealed + 1
      const maxSafe = GRID_SIZE - mineCount

      if (newSafeCount === maxSafe) {
        // Revealed every safe tile — auto cashout
        const mult = calcMultiplier(mineCount, newSafeCount)
        const winnings = +(betAmount * mult).toFixed(2)
        setBalance(b => +(b + winnings).toFixed(2))
        setProfit(+(winnings - betAmount).toFixed(2))
        setSafeRevealed(newSafeCount)
        setGameState('won')
        setMessage(pick(SARCASTIC_WINS))
        return next.map(t => ({ ...t, revealed: true }))
      }

      setSafeRevealed(newSafeCount)
      return next
    })
  }, [gameState, safeRevealed, mineCount, betAmount])

  const cashout = useCallback(() => {
    if (gameState !== 'playing' || safeRevealed === 0) return
    setBalance(b => +(b + cashoutValue).toFixed(2))
    setProfit(+(cashoutValue - betAmount).toFixed(2))
    setBoard(prev => prev.map(t => ({ ...t, revealed: true })))
    setGameState('won')
    setMessage(pick(SARCASTIC_WINS))
  }, [gameState, safeRevealed, cashoutValue, betAmount])

  const reset = useCallback(() => {
    setBoard(null)
    setGameState('idle')
    setSafeRevealed(0)
    setProfit(0)
    setMessage('')
  }, [])

  const reloadBalance = useCallback(() => {
    setBalance(INITIAL_BALANCE)
  }, [])

  return {
    balance, betAmount, setBetAmount,
    mineCount, setMineCount,
    board, gameState,
    multiplier, cashoutValue,
    safeRevealed, profit, message,
    startGame, revealTile, cashout, reset, reloadBalance,
  }
}
