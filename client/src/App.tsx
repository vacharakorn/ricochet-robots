import { useGameState } from './hooks/useGameState';
import { useGameStore } from './store/gameSlice';
import Lobby from './components/Lobby';
import RoomWaiting from './components/RoomWaiting';
import GameView from './components/GameView';
import GameOver from './components/GameOver';

export default function App() {
  useGameState();

  const { gameState, connected, serverError } = useGameStore();

  if (!connected && !gameState) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-400 text-lg">
          {serverError ?? 'Connecting to server…'}
        </p>
      </div>
    );
  }

  if (!gameState) return <Lobby />;
  if (gameState.phase === 'waiting') return <RoomWaiting />;
  if (gameState.phase === 'gameover') return <GameOver />;
  return <GameView />;
}
