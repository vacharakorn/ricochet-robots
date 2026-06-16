import { useState, useEffect } from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameSlice';

export default function Lobby() {
  const [name, setName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const serverError = useGameStore((s) => s.serverError);

  // Pre-fill room code from ?room=XXXX URL param
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setJoinCode(roomParam.toUpperCase());
      setTab('join');
    }
  }, []);

  const create = () => {
    if (!name.trim()) return;
    socket.emit('room:create', { playerName: name.trim() });
  };

  const join = () => {
    if (!name.trim() || !joinCode.trim()) return;
    socket.emit('room:join', { playerName: name.trim(), roomCode: joinCode.trim().toUpperCase() });
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-8">
      <h1 className="text-5xl font-bold tracking-tight">Ricochet Robots</h1>

      <div className="bg-gray-800 rounded-2xl p-8 w-80 flex flex-col gap-4 shadow-xl">
        <input
          className="input"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          onKeyDown={(e) => e.key === 'Enter' && (tab === 'create' ? create() : join())}
        />

        <div className="flex gap-2">
          <button
            className={`flex-1 btn ${tab === 'create' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('create')}
          >
            Create
          </button>
          <button
            className={`flex-1 btn ${tab === 'join' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('join')}
          >
            Join
          </button>
        </div>

        {tab === 'join' && (
          <input
            className="input uppercase tracking-widest"
            placeholder="Room code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            maxLength={4}
            onKeyDown={(e) => e.key === 'Enter' && join()}
          />
        )}

        {tab === 'join' && (
          <p className="text-xs text-gray-500 text-center">
            If the game is already in progress, you'll join as a spectator.
          </p>
        )}

        {serverError && <p className="text-red-400 text-sm">{serverError}</p>}

        <button
          className="btn btn-primary"
          onClick={tab === 'create' ? create : join}
        >
          {tab === 'create' ? 'Create Room' : 'Join Room'}
        </button>
      </div>
    </div>
  );
}
