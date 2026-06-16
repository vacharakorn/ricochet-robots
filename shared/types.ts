export type Direction = 'N' | 'S' | 'E' | 'W';
export type RobotColor = 'red' | 'blue' | 'green' | 'yellow';
export type PlayerColor = 'cyan' | 'pink' | 'lime' | 'orange' | 'violet' | 'amber' | 'teal' | 'rose';

export interface CellWalls {
  N: boolean;
  S: boolean;
  E: boolean;
  W: boolean;
}

/** Flat array of 256 CellWalls. Index = row * 16 + col. */
export type BoardWalls = CellWalls[];

export interface Position {
  row: number;
  col: number;
}

export type RobotPositions = Record<RobotColor, Position>;

export interface Target {
  robot: RobotColor | 'any';
  row: number;
  col: number;
  symbol: string;
}

export type GamePhase =
  | 'waiting'
  | 'active'
  | 'countdown'
  | 'demonstration'
  | 'result'
  | 'gameover';

export interface PlayerState {
  id: string;
  name: string;
  cards: number;
  currentBid: number | null;
  color: PlayerColor;
  isSpectator: boolean;
}

export interface GameState {
  phase: GamePhase;
  board: BoardWalls;
  robots: RobotPositions;
  /** Positions used during the live demonstration — may differ from committed robots. */
  demoRobots: RobotPositions;
  /** Move history for the current demonstration. */
  demoMoves: { robot: RobotColor; direction: Direction }[];
  /** The bid count of the current demonstrator (0 if not in demonstration). */
  demoBidCount: number;
  target: Target | null;
  players: PlayerState[];
  bids: { playerId: string; count: number }[];
  countdown: number;
  demonstratorId: string | null;
  hostId: string | null;
  roundNumber: number;
  totalRounds: number;
  readyPlayers: string[];
}

// ─── Socket event payloads ────────────────────────────────────────────────────

export interface C2S_RoomCreate { playerName: string; }
export interface C2S_RoomJoin   { roomCode: string; playerName: string; }
export interface C2S_BidAnnounce { count: number; }
export interface C2S_DemoMove   { robot: RobotColor; direction: Direction; }

export interface S2C_RoomJoined { roomCode: string; gameState: GameState; playerId: string; }
export interface S2C_RoomError  { message: string; }
export interface S2C_BidPlaced  { playerId: string; count: number; countdown: number; }
export interface S2C_BidCountdown { seconds: number; }
export interface S2C_DemoRobotMoved { demoRobots: RobotPositions; moveCount: number; }
export interface S2C_RoundResult { winnerId: string | null; target: Target; scores: PlayerState[]; }
export interface S2C_PlayerLeft  { playerId: string; }
