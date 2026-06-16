import { useEffect, useRef } from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameSlice';

const KEY_MAP: Record<string, 'N' | 'S' | 'E' | 'W'> = {
  ArrowUp: 'N', ArrowDown: 'S', ArrowRight: 'E', ArrowLeft: 'W',
};

export function useKeyboardDemo() {
  const selectedRobot = useGameStore((s) => s.selectedRobot);
  const ref = useRef(selectedRobot);
  ref.current = selectedRobot;

  const phase = useGameStore((s) => s.gameState?.phase);
  const myId = useGameStore((s) => s.myPlayerId);
  const demonstratorId = useGameStore((s) => s.gameState?.demonstratorId);

  useEffect(() => {
    if (phase !== 'demonstration' || myId !== demonstratorId) return;

    const handler = (e: KeyboardEvent) => {
      const dir = KEY_MAP[e.key];
      if (!dir) return;
      e.preventDefault();
      socket.emit('demo:move', { robot: ref.current, direction: dir });
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [phase, myId, demonstratorId]);
}
