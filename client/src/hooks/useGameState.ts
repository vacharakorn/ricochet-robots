import { useEffect } from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameSlice';
import { playMove, playSuccess, playForfeit, playBid } from '../utils/sounds';
import { recordResult } from '../utils/leaderboard';
import type {
  GameState, S2C_RoomJoined, S2C_RoomError,
  S2C_DemoRobotMoved,
} from '@ricochet/shared';

export function useGameState() {
  const { setConnected, setServerError, setRoomJoined, setGameState, setDemoRobots } =
    useGameStore();

  useEffect(() => {
    socket.connect();

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setServerError('Server is warming up, please wait…'));

    socket.on('room:joined', ({ roomCode, gameState, playerId }: S2C_RoomJoined) => {
      setRoomJoined(roomCode, playerId, gameState);
    });

    socket.on('room:error', ({ message }: S2C_RoomError) => {
      setServerError(message);
    });

    socket.on('game:state', (state: GameState) => setGameState(state));
    socket.on('round:next', (state: GameState) => setGameState(state));

    socket.on('round:result', ({ winnerId, scores }: { winnerId: string | null; target: unknown; scores: GameState['players'] }) => {
      const myId = useGameStore.getState().myPlayerId;
      if (winnerId !== null) {
        if (winnerId === myId) playSuccess();
        else playForfeit();
      }
      useGameStore.getState().setGameState({
        ...useGameStore.getState().gameState!,
        phase: 'result',
        players: scores,
      });
    });

    socket.on('demo:robotMoved', ({ demoRobots }: S2C_DemoRobotMoved) => {
      setDemoRobots(demoRobots);
      playMove();
    });

    socket.on('bid:placed', () => {
      playBid();
    });

    socket.on('game:over', ({ scores }: { scores: GameState['players'] }) => {
      const myId = useGameStore.getState().myPlayerId;
      const myPlayer = scores.find((p) => p.id === myId);
      if (myPlayer && !myPlayer.isSpectator) {
        const sorted = [...scores].filter((p) => !p.isSpectator).sort((a, b) => b.cards - a.cards);
        recordResult(sorted[0]?.id === myId);
      }
      useGameStore.getState().setGameState({
        ...useGameStore.getState().gameState!,
        phase: 'gameover',
        players: scores,
      });
    });

    socket.on('player:left', () => {
      // game:state follows immediately from server; no local action needed
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off('room:joined');
      socket.off('room:error');
      socket.off('game:state');
      socket.off('round:next');
      socket.off('round:result');
      socket.off('demo:robotMoved');
      socket.off('bid:placed');
      socket.off('game:over');
      socket.off('player:left');
      socket.disconnect();
    };
  }, []);
}
