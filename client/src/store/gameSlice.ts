import { create } from 'zustand';
import type { GameState, RobotColor, RobotPositions } from '@ricochet/shared';

interface Store {
  gameState: GameState | null;
  myPlayerId: string | null;
  roomCode: string | null;
  connected: boolean;
  serverError: string | null;
  selectedRobot: RobotColor;

  setConnected: (v: boolean) => void;
  setServerError: (msg: string | null) => void;
  setRoomJoined: (roomCode: string, playerId: string, state: GameState) => void;
  setGameState: (state: GameState) => void;
  setDemoRobots: (demoRobots: RobotPositions) => void;
  setSelectedRobot: (robot: RobotColor) => void;
  reset: () => void;
}

export const useGameStore = create<Store>((set) => ({
  gameState: null,
  myPlayerId: null,
  roomCode: null,
  connected: false,
  serverError: null,
  selectedRobot: 'red',

  setConnected: (v) => set({ connected: v }),
  setServerError: (msg) => set({ serverError: msg }),
  setRoomJoined: (roomCode, playerId, state) =>
    set({ roomCode, myPlayerId: playerId, gameState: state, serverError: null }),
  setGameState: (state) => set({ gameState: state }),
  setDemoRobots: (demoRobots) =>
    set((s) => s.gameState ? { gameState: { ...s.gameState, demoRobots } } : {}),
  setSelectedRobot: (robot) => set({ selectedRobot: robot }),
  reset: () => set({ gameState: null, myPlayerId: null, roomCode: null, serverError: null }),
}));
