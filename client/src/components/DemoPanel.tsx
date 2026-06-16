import { socket } from '../socket';
import { useGameStore } from '../store/gameSlice';
import { useKeyboardDemo } from '../hooks/useKeyboardDemo';
import { ROBOT_BG, ROBOT_TEXT } from '../utils/colors';
import type { RobotColor } from '@ricochet/shared';

const ROBOT_COLORS: RobotColor[] = ['red', 'blue', 'green', 'yellow'];

const ROBOT_BTN: Record<RobotColor, string> = {
  red:    'bg-red-500 hover:bg-red-400',
  blue:   'bg-blue-500 hover:bg-blue-400',
  green:  'bg-green-500 hover:bg-green-400',
  yellow: 'bg-yellow-400 hover:bg-yellow-300 text-black',
};

const DIR_LABELS: Record<string, string> = { N: '▲', S: '▼', E: '▶', W: '◀' };

export default function DemoPanel() {
  const { gameState, myPlayerId } = useGameStore();
  const selectedRobot = useGameStore((s) => s.selectedRobot);
  const setSelectedRobot = useGameStore((s) => s.setSelectedRobot);
  useKeyboardDemo();

  if (!gameState || gameState.phase !== 'demonstration') return null;

  const { demonstratorId, demoMoves, demoBidCount, hostId } = gameState;
  const isMe = myPlayerId === demonstratorId;
  const isHost = myPlayerId === hostId;
  const demonstrator = gameState.players.find((p) => p.id === demonstratorId);
  const moveCount = demoMoves.length;
  const movesLeft = demoBidCount - moveCount;

  const move = (dir: 'N' | 'S' | 'E' | 'W') => {
    socket.emit('demo:move', { robot: selectedRobot, direction: dir });
  };

  const MoveHistory = () => (
    <div className="flex flex-col gap-0.5 max-h-28 overflow-y-auto">
      {demoMoves.length === 0 ? (
        <p className="text-xs text-gray-500 text-center italic">No moves yet</p>
      ) : (
        demoMoves.map((m, i) => (
          <div key={i} className="flex items-center gap-1 text-xs">
            <span className="text-gray-500 w-4 text-right">{i + 1}.</span>
            <span className={`w-2 h-2 rounded-full ${ROBOT_BG[m.robot]}`} />
            <span className={`capitalize ${ROBOT_TEXT[m.robot]}`}>{m.robot}</span>
            <span className="text-gray-400">{DIR_LABELS[m.direction]}</span>
          </div>
        ))
      )}
    </div>
  );

  if (!isMe) {
    return (
      <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-3 min-w-[200px]">
        <div className="text-center">
          <p className="text-gray-400 text-sm">Watching</p>
          <p className="font-bold text-lg">{demonstrator?.name ?? '?'}</p>
          <p className="text-gray-300 text-sm">
            {moveCount} / {demoBidCount} move{demoBidCount !== 1 ? 's' : ''}
          </p>
        </div>

        <MoveHistory />

        {isHost && (
          <button
            className="btn bg-orange-600 hover:bg-orange-500 text-white text-sm w-full"
            onClick={() => socket.emit('demo:forceSkip', {})}
          >
            Force Skip (−1 card)
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-3 min-w-[200px]">
      <div className="text-center">
        <p className="text-sm text-gray-400">Your turn</p>
        <p className={`text-xl font-mono font-bold ${movesLeft <= 0 ? 'text-red-400' : movesLeft <= 2 ? 'text-yellow-400' : 'text-green-400'}`}>
          {moveCount} / {demoBidCount}
        </p>
        <p className="text-xs text-gray-500">moves used</p>
      </div>

      <div className="flex gap-1 justify-center">
        {ROBOT_COLORS.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedRobot(c)}
            className={`w-8 h-8 rounded-full border-2 transition-all ${ROBOT_BTN[c]} ${
              selectedRobot === c ? 'border-white scale-110' : 'border-transparent'
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-1 w-28 mx-auto">
        <div />
        <button className="btn btn-ghost" onClick={() => move('N')}>▲</button>
        <div />
        <button className="btn btn-ghost" onClick={() => move('W')}>◀</button>
        <div className="flex items-center justify-center">
          <div className={`w-4 h-4 rounded-full ${ROBOT_BG[selectedRobot]}`} />
        </div>
        <button className="btn btn-ghost" onClick={() => move('E')}>▶</button>
        <div />
        <button className="btn btn-ghost" onClick={() => move('S')}>▼</button>
        <div />
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-xs text-gray-400 uppercase tracking-wider">Move history</p>
        <MoveHistory />
      </div>

      <div className="flex gap-2">
        <button
          className="flex-1 btn btn-ghost text-sm"
          onClick={() => socket.emit('demo:undo', {})}
          disabled={moveCount === 0}
        >
          Undo
        </button>
        <button
          className="flex-1 btn btn-primary text-sm"
          onClick={() => socket.emit('demo:submit', {})}
        >
          Submit
        </button>
      </div>

      <button
        className="btn text-gray-500 text-xs"
        onClick={() => socket.emit('demo:forfeit', {})}
      >
        Forfeit
      </button>

      {isHost && (
        <button
          className="btn bg-orange-600 hover:bg-orange-500 text-white text-xs"
          onClick={() => socket.emit('demo:forceSkip', {})}
        >
          Force Skip (−1 card)
        </button>
      )}
    </div>
  );
}
