import { useGameStore } from '../store/gameSlice';
import { PLAYER_BG } from '../utils/colors';

export default function Scoreboard() {
  const { gameState, myPlayerId } = useGameStore();
  if (!gameState) return null;

  const activePlayers = gameState.players.filter((p) => !p.isSpectator);
  const spectators = gameState.players.filter((p) => p.isSpectator);

  return (
    <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-2 min-w-[180px]">
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Players</h2>
      {activePlayers.map((p) => {
        const bid = gameState.bids.find((b) => b.playerId === p.id);
        return (
          <div
            key={p.id}
            className={`flex justify-between items-center rounded-lg px-2 py-1 ${
              p.id === myPlayerId ? 'bg-gray-700' : ''
            } ${p.id === gameState.demonstratorId ? 'ring-1 ring-yellow-400' : ''}`}
          >
            <span className="flex items-center gap-2 text-sm">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${PLAYER_BG[p.color]}`} />
              {p.name}
              {p.id === gameState.demonstratorId && (
                <span className="text-yellow-400 text-xs">▶</span>
              )}
            </span>
            <div className="flex items-center gap-2">
              {bid && (
                <span className="text-xs text-blue-300 font-mono">{bid.count}</span>
              )}
              <span className="text-yellow-400 font-bold text-sm">{p.cards}</span>
            </div>
          </div>
        );
      })}

      {spectators.length > 0 && (
        <>
          <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Spectators</p>
          {spectators.map((p) => (
            <div key={p.id} className="flex items-center gap-2 px-2 py-0.5 text-xs text-gray-500">
              <span className={`w-2 h-2 rounded-full shrink-0 ${PLAYER_BG[p.color]}`} />
              {p.name}
              {p.id === myPlayerId && <span>(you)</span>}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
