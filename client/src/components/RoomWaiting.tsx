import { useRef, useState } from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameSlice';
import { PLAYER_BG } from '../utils/colors';

export default function RoomWaiting() {
  const { gameState, myPlayerId, roomCode } = useGameStore();
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!gameState) return null;

  const isHost = myPlayerId === gameState.hostId;
  const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;

  const markCopied = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyInvite = () => {
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = inviteUrl;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      markCopied();
    };

    if (navigator.clipboard) {
      navigator.clipboard.writeText(inviteUrl).then(markCopied).catch(fallback);
    } else {
      fallback();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-6">
      <h1 className="text-4xl font-bold">Waiting Room</h1>

      <div className="flex items-center gap-3">
        <p className="text-gray-400">
          Room code: <span className="font-mono text-white text-2xl tracking-widest">{roomCode}</span>
        </p>
      </div>

      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          readOnly
          value={inviteUrl}
          className="input text-xs text-gray-400 w-64"
        />
        <button className="btn btn-ghost text-sm" onClick={copyInvite}>
          {copied ? '✓ Copied!' : 'Copy link'}
        </button>
      </div>

      <div className="bg-gray-800 rounded-xl p-6 w-72 flex flex-col gap-2">
        <p className="text-gray-400 text-sm mb-1">Players ({gameState.players.length}/8)</p>
        {gameState.players.map((p) => (
          <div key={p.id} className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full shrink-0 ${PLAYER_BG[p.color]}`} />
            <span className="text-white">{p.name}</span>
            {p.id === gameState.hostId && (
              <span className="text-xs text-yellow-400">(host)</span>
            )}
            {p.id === myPlayerId && p.id !== gameState.hostId && (
              <span className="text-xs text-gray-500">(you)</span>
            )}
          </div>
        ))}
      </div>

      {isHost ? (
        <button
          className="btn btn-primary"
          disabled={gameState.players.filter((p) => !p.isSpectator).length < 2}
          onClick={() => socket.emit('room:start', {})}
        >
          {gameState.players.filter((p) => !p.isSpectator).length < 2
            ? 'Need at least 2 players'
            : 'Start Game'}
        </button>
      ) : (
        <p className="text-gray-400">Waiting for host to start…</p>
      )}
    </div>
  );
}
