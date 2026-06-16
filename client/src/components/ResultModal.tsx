import { socket } from '../socket';
import { useGameStore } from '../store/gameSlice';
import { PLAYER_BG, ROBOT_TEXT, SYMBOLS } from '../utils/colors';

export default function ResultModal() {
  const { gameState, myPlayerId } = useGameStore();
  if (!gameState || gameState.phase !== 'result') return null;

  const { target, players, bids, demonstratorId, readyPlayers } = gameState;
  const iAmReady = myPlayerId ? readyPlayers.includes(myPlayerId) : false;

  const winner = players.find((p) =>
    bids.find((b) => b.playerId === p.id && b.playerId === demonstratorId),
  ) ?? null;

  const targetSymbol = target ? (SYMBOLS[target.symbol] ?? target.symbol) : '';
  const robotColorClass = target ? ROBOT_TEXT[target.robot] : '';

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-10">
      <div className="bg-gray-800 rounded-2xl p-8 flex flex-col items-center gap-4 shadow-2xl min-w-[260px]">
        {winner ? (
          <>
            <p className="text-3xl">🎯</p>
            <p className="text-xl font-bold">{winner.name} wins the round!</p>
          </>
        ) : (
          <>
            <p className="text-3xl">😔</p>
            <p className="text-xl font-bold">No one solved it</p>
          </>
        )}

        {target && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-400">Target:</span>
            <span className={`font-semibold capitalize ${robotColorClass}`}>
              {target.robot === 'any' ? 'Any robot' : `${target.robot} robot`}
            </span>
            <span className="text-lg">{targetSymbol}</span>
            <span className="text-gray-400 capitalize">{target.symbol}</span>
          </div>
        )}

        <div className="flex flex-col gap-1 w-full mt-2">
          {[...players]
            .sort((a, b) => b.cards - a.cards)
            .map((p) => (
              <div key={p.id} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${PLAYER_BG[p.color]}`} />
                  <span className={p.id === myPlayerId ? 'text-white font-semibold' : 'text-gray-300'}>
                    {p.name}
                    {p.isSpectator && <span className="text-gray-500 text-xs ml-1">(spectator)</span>}
                  </span>
                  {!p.isSpectator && readyPlayers.includes(p.id) && (
                    <span className="text-green-400 text-xs">✓ ready</span>
                  )}
                </span>
                {!p.isSpectator && (
                  <span className="text-yellow-400 font-bold">{p.cards} 🏆</span>
                )}
              </div>
            ))}
        </div>

        <button
          className="btn btn-primary mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={iAmReady}
          onClick={() => socket.emit('player:ready', {})}
        >
          {iAmReady ? '✓ Ready!' : 'Ready for next round'}
        </button>
      </div>
    </div>
  );
}
