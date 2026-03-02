import { useGame } from './hooks/useGame'
import Tile from './components/Tile'
import Controls from './components/Controls'
import './App.css'

export default function App() {
  const game = useGame()

  return (
    <div className="game-wrapper">
      <Controls
        balance={game.balance}
        betAmount={game.betAmount}
        setBetAmount={game.setBetAmount}
        mineCount={game.mineCount}
        setMineCount={game.setMineCount}
        gameState={game.gameState}
        multiplier={game.multiplier}
        cashoutValue={game.cashoutValue}
        safeRevealed={game.safeRevealed}
        profit={game.profit}
        startGame={game.startGame}
        cashout={game.cashout}
        reset={game.reset}
        reloadBalance={game.reloadBalance}
        message={game.message}
      />

      <div className="board-area">
        <div className="board-header">
          {game.gameState === 'idle' && 'Place your bet to start'}
          {game.gameState === 'playing' && `${game.safeRevealed} safe · ${game.mineCount} mines hidden`}
          {game.gameState === 'won' && 'Cashed out successfully'}
          {game.gameState === 'lost' && 'You hit a mine'}
        </div>

        <div className="board">
          {game.board
            ? game.board.map(tile => (
                <Tile
                  key={tile.id}
                  tile={tile}
                  onClick={game.revealTile}
                  gameState={game.gameState}
                />
              ))
            : Array.from({ length: 25 }, (_, i) => (
                <Tile
                  key={i}
                  tile={{ id: i, hasMine: false, revealed: false }}
                  onClick={() => {}}
                  gameState="idle"
                />
              ))
          }
        </div>
      </div>
    </div>
  )
}
