import { useState, useEffect } from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameSlice';
import { ROBOT_TEXT, SYMBOLS } from '../utils/colors';

export default function BiddingPanel() {
  const { gameState, myPlayerId } = useGameStore();
  const [bidValue, setBidValue] = useState(1);
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    const handler = ({ seconds }: { seconds: number }) => setCountdown(seconds);
    socket.on('bid:countdown', handler);
    return () => { socket.off('bid:countdown', handler); };
  }, []);

  useEffect(() => {
    if (gameState?.phase === 'active') setCountdown(null);
  }, [gameState?.phase]);

  if (!gameState) return null;
  const { phase, bids, target, hostId } = gameState;
  if (phase !== 'active' && phase !== 'countdown') return null;

  const isHost = myPlayerId === hostId;
  const myBid = bids.find((b) => b.playerId === myPlayerId);
  const amISpectator = gameState.players.find((p) => p.id === myPlayerId)?.isSpectator ?? false;

  const robotColorClass = target ? ROBOT_TEXT[target.robot] : '';
  const targetSymbol = target ? (SYMBOLS[target.symbol] ?? target.symbol) : '';

  const announce = () => {
    if (amISpectator) return;
    if (myBid && bidValue >= myBid.count) return;
    socket.emit('bid:announce', { count: bidValue });
  };

  return (
    <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-3 min-w-[200px]">
      {target && (
        <div className="text-center">
          <p className="text-xs text-gray-400 uppercase tracking-wider">Target</p>
          <p className={`text-lg font-bold capitalize ${robotColorClass}`}>
            {target.robot === 'any' ? 'Any robot' : `${target.robot} robot`}
          </p>
          <p className="text-2xl">{targetSymbol}</p>
          <p className="text-sm text-gray-300 capitalize">{target.symbol}</p>
        </div>
      )}

      {phase === 'countdown' && countdown !== null && (
        <div className="text-center flex flex-col gap-2">
          <p className="text-3xl font-mono font-bold text-yellow-400">{countdown}s</p>
          {isHost && (
            <button
              className="btn bg-orange-600 hover:bg-orange-500 text-white text-sm w-full"
              onClick={() => socket.emit('demo:forceStart', {})}
            >
              Force Start Demo
            </button>
          )}
        </div>
      )}

      {amISpectator ? (
        <p className="text-center text-gray-500 text-sm italic">Spectating</p>
      ) : !myBid ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <button
              className="btn btn-ghost px-2"
              onClick={() => setBidValue((v) => Math.max(1, v - 1))}
            >−</button>
            <span className="flex-1 text-center text-2xl font-mono font-bold">{bidValue}</span>
            <button
              className="btn btn-ghost px-2"
              onClick={() => setBidValue((v) => Math.min(30, v + 1))}
            >+</button>
          </div>
          <button className="btn btn-primary" onClick={announce}>
            Announce {bidValue}
          </button>
        </div>
      ) : (
        <div className="text-center">
          <p className="text-gray-400 text-sm">Your bid</p>
          <p className="text-2xl font-mono font-bold text-green-400">{myBid.count}</p>
        </div>
      )}

      {bids.length > 0 && (
        <div className="flex flex-col gap-1 mt-1">
          <p className="text-xs text-gray-400 uppercase tracking-wider">All bids</p>
          {[...bids].sort((a, b) => a.count - b.count).map((b) => {
            const player = gameState.players.find((p) => p.id === b.playerId);
            return (
              <div key={b.playerId} className="flex justify-between text-sm">
                <span className="text-gray-300">{player?.name ?? '?'}</span>
                <span className="font-mono font-bold">{b.count}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
