import Board from './Board/Board';
import Scoreboard from './Scoreboard';
import BiddingPanel from './BiddingPanel';
import DemoPanel from './DemoPanel';
import ResultModal from './ResultModal';
import { useGameStore } from '../store/gameSlice';

export default function GameView() {
  const gameState = useGameStore((s) => s.gameState);
  if (!gameState) return null;

  const { phase, roundNumber, totalRounds } = gameState;
  const showBidding = phase === 'active' || phase === 'countdown';
  const showDemo = phase === 'demonstration';

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <header className="flex items-center justify-between px-6 py-3 bg-gray-900 border-b border-gray-700">
        <h1 className="text-xl font-bold tracking-tight">Ricochet Robots</h1>
        <span className="text-gray-400 text-sm">
          Round {roundNumber} / {totalRounds}
        </span>
      </header>

      <div className="flex flex-1 gap-4 p-4 overflow-hidden">
        <div className="flex-1 flex items-center justify-center overflow-hidden">
          <Board />
        </div>

        <div className="flex flex-col gap-4 w-52 shrink-0 overflow-y-auto">
          <Scoreboard />
          {showBidding && <BiddingPanel />}
          {showDemo && <DemoPanel />}
        </div>
      </div>

      <ResultModal />
    </div>
  );
}
