import { useGameStore } from '../store/gameSlice';
import { socket } from '../socket';
import { PLAYER_BG } from '../utils/colors';
import { getStats } from '../utils/leaderboard';

export default function GameOver() {
  const { gameState, myPlayerId } = useGameStore();
  if (!gameState) return null;

  const activePlayers = gameState.players.filter((p) => !p.isSpectator);
  const sorted = [...activePlayers].sort((a, b) => b.cards - a.cards);
  const winner = sorted[0];
  const isWinner = winner?.id === myPlayerId;

  const stats = getStats();

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-6">
      <h1 className="text-5xl font-bold">Game Over</h1>

      {winner && (
        <p className="text-2xl text-yellow-400 font-semibold">
          🏆 {winner.name} wins with {winner.cards} card{winner.cards !== 1 ? 's' : ''}!
        </p>
      )}

      <div className="bg-gray-800 rounded-xl p-6 w-72 flex flex-col gap-2">
        {sorted.map((p, i) => (
          <div
            key={p.id}
            className={`flex justify-between items-center px-2 py-1 rounded-lg ${
              p.id === myPlayerId ? 'bg-gray-700' : ''
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="text-gray-400 w-5 text-right">{i + 1}.</span>
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${PLAYER_BG[p.color]}`} />
              <span>{p.name}</span>
            </span>
            <span className="text-yellow-400 font-bold">{p.cards} 🏆</span>
          </div>
        ))}
      </div>

      {stats.gamesPlayed > 0 && (
        <div className="bg-gray-800 rounded-xl p-4 w-72 text-center">
          <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Your record</p>
          <div className="flex justify-around">
            <div>
              <p className="text-2xl font-bold text-green-400">{stats.wins}</p>
              <p className="text-xs text-gray-400">Wins</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-400">{stats.losses}</p>
              <p className="text-xs text-gray-400">Losses</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-300">{stats.gamesPlayed}</p>
              <p className="text-xs text-gray-400">Played</p>
            </div>
          </div>
        </div>
      )}

      <button
        className="btn btn-primary"
        onClick={() => {
          socket.disconnect();
          window.location.href = window.location.pathname;
        }}
      >
        Play Again
      </button>
    </div>
  );
}
