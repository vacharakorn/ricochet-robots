import type { Server, Socket } from 'socket.io';
import type {
  GameState, GamePhase, PlayerState, RobotPositions,
  RobotColor, Direction, Target, PlayerColor,
} from '../../shared/types';
import { BOARD } from './BoardData';
import { shuffleDeck } from './TargetCards';
import { moveRobot, replayMoves } from './GameEngine';

const INITIAL_ROBOTS: RobotPositions = {
  red:    { row: 3,  col: 3  },
  blue:   { row: 3,  col: 12 },
  green:  { row: 12, col: 3  },
  yellow: { row: 12, col: 12 },
};

const PLAYER_COLORS: PlayerColor[] = [
  'cyan', 'pink', 'lime', 'orange', 'violet', 'amber', 'teal', 'rose',
];

const COUNTDOWN_SECONDS = 60;
const RESULT_AUTO_ADVANCE_MS = 6000;

export class GameRoom {
  readonly code: string;
  private io: Server;
  private players: Map<string, PlayerState> = new Map();
  private hostId: string;
  private usedColors: Set<PlayerColor> = new Set();

  private phase: GamePhase = 'waiting';
  private robots: RobotPositions = { ...INITIAL_ROBOTS };
  private demoRobots: RobotPositions = { ...INITIAL_ROBOTS };
  private deck: Target[] = [];
  private target: Target | null = null;
  private bids: { playerId: string; count: number }[] = [];
  private countdown = 0;
  private countdownTimer: ReturnType<typeof setInterval> | null = null;
  private demonstratorId: string | null = null;
  private demoMoves: { robot: RobotColor; direction: Direction }[] = [];
  private readyPlayers: Set<string> = new Set();
  private pendingDemonstrators: string[] = [];

  constructor(code: string, io: Server, hostId: string, hostName: string) {
    this.code = code;
    this.io = io;
    this.hostId = hostId;
    const color = this.nextColor();
    this.players.set(hostId, { id: hostId, name: hostName, cards: 0, currentBid: null, color, isSpectator: false });
  }

  private nextColor(): PlayerColor {
    for (const c of PLAYER_COLORS) {
      if (!this.usedColors.has(c)) {
        this.usedColors.add(c);
        return c;
      }
    }
    return 'cyan';
  }

  addPlayer(id: string, name: string, asSpectator = false): void {
    const color = this.nextColor();
    this.players.set(id, { id, name, cards: 0, currentBid: null, color, isSpectator: asSpectator });
    this.io.to(this.code).emit('game:state', this.buildState());
  }

  removePlayer(id: string): void {
    const player = this.players.get(id);
    if (player) this.usedColors.delete(player.color);
    this.players.delete(id);
    if (id === this.hostId) {
      const next = [...this.players.values()].find((p) => !p.isSpectator)?.id
        ?? this.players.keys().next().value;
      if (next) this.hostId = next;
    }
    if (this.phase === 'countdown' || this.phase === 'active') {
      this.bids = this.bids.filter((b) => b.playerId !== id);
    }
    if (id === this.demonstratorId) {
      this.nextDemonstrator();
    }
    this.io.to(this.code).emit('player:left', { playerId: id });
    this.io.to(this.code).emit('game:state', this.buildState());
  }

  isEmpty(): boolean {
    return this.players.size === 0;
  }

  get hostPlayerId(): string {
    return this.hostId;
  }

  get currentPhase(): GamePhase {
    return this.phase;
  }

  startGame(): void {
    const activePlayers = [...this.players.values()].filter((p) => !p.isSpectator);
    if (this.phase !== 'waiting' || activePlayers.length < 2) return;
    this.deck = shuffleDeck();
    this.robots = { ...INITIAL_ROBOTS };
    this.players.forEach((p) => { p.cards = 0; p.currentBid = null; });
    this.beginRound();
  }

  handleBid(playerId: string, count: number): void {
    const player = this.players.get(playerId);
    if (!player || player.isSpectator) return;
    if (this.phase !== 'active' && this.phase !== 'countdown') return;
    if (count < 1 || count > 30) return;

    const existing = this.bids.findIndex((b) => b.playerId === playerId);
    if (existing >= 0) {
      if (count < this.bids[existing].count) this.bids[existing].count = count;
      else return;
    } else {
      this.bids.push({ playerId, count });
    }

    player.currentBid = count;

    if (this.phase === 'active') {
      this.phase = 'countdown';
      this.countdown = COUNTDOWN_SECONDS;
      this.startCountdownTimer();
    }

    this.io.to(this.code).emit('bid:placed', { playerId, count, countdown: this.countdown });
    this.io.to(this.code).emit('game:state', this.buildState());
  }

  handleDemoMove(playerId: string, robot: RobotColor, direction: Direction): void {
    if (this.phase !== 'demonstration' || playerId !== this.demonstratorId) return;

    const bidCount = this.bids.find((b) => b.playerId === this.demonstratorId)?.count ?? Infinity;
    if (this.demoMoves.length >= bidCount) return;

    const newPos = moveRobot(BOARD, this.demoRobots, robot, direction);
    if (newPos.row === this.demoRobots[robot].row && newPos.col === this.demoRobots[robot].col) return;

    this.demoRobots = { ...this.demoRobots, [robot]: newPos };
    this.demoMoves.push({ robot, direction });

    this.io.to(this.code).emit('demo:robotMoved', {
      demoRobots: this.demoRobots,
      moveCount: this.demoMoves.length,
    });
    this.io.to(this.code).emit('game:state', this.buildState());
  }

  handleDemoUndo(playerId: string): void {
    if (this.phase !== 'demonstration' || playerId !== this.demonstratorId) return;
    if (this.demoMoves.length === 0) return;

    this.demoMoves.pop();
    this.demoRobots = replayMoves(BOARD, this.robots, this.demoMoves);
    this.io.to(this.code).emit('demo:robotMoved', {
      demoRobots: this.demoRobots,
      moveCount: this.demoMoves.length,
    });
    this.io.to(this.code).emit('game:state', this.buildState());
  }

  handleDemoSubmit(playerId: string): void {
    if (this.phase !== 'demonstration' || playerId !== this.demonstratorId) return;

    const winnerBid = this.pendingDemonstrators.length > 0
      ? this.bids.find((b) => b.playerId === playerId)
      : null;
    const bidCount = winnerBid?.count ?? Infinity;

    const finalPositions = replayMoves(BOARD, this.robots, this.demoMoves);
    const target = this.target!;
    const targetRobots: RobotColor[] = target.robot === 'any'
      ? ['red', 'blue', 'green', 'yellow']
      : [target.robot];

    const reached = targetRobots.some(
      (r) => finalPositions[r].row === target.row && finalPositions[r].col === target.col,
    );
    const validMoveCount = this.demoMoves.length <= bidCount;

    if (reached && validMoveCount) {
      const winner = this.players.get(playerId)!;
      winner.cards += 1;
      this.robots = finalPositions;
      this.phase = 'result';
      this.clearCountdownTimer();

      this.io.to(this.code).emit('round:result', {
        winnerId: playerId,
        target,
        scores: [...this.players.values()],
      });
      this.io.to(this.code).emit('game:state', this.buildState());
      this.scheduleNextRound();
    } else {
      this.nextDemonstrator();
    }
  }

  handleDemoForfeit(playerId: string): void {
    if (this.phase !== 'demonstration' || playerId !== this.demonstratorId) return;
    this.nextDemonstrator();
  }

  /** Host-only: immediately end the countdown and start the demonstration phase. */
  handleForceStart(playerId: string): void {
    if (playerId !== this.hostId) return;
    if (this.phase !== 'countdown') return;
    this.clearCountdownTimer();
    this.startDemonstration();
  }

  /** Host-only: force-skip the current demonstrator and deduct 1 card as penalty. */
  handleForceSkip(playerId: string): void {
    if (playerId !== this.hostId) return;
    if (this.phase !== 'demonstration') return;
    const demonstrator = this.demonstratorId ? this.players.get(this.demonstratorId) : null;
    if (demonstrator) {
      demonstrator.cards = Math.max(0, demonstrator.cards - 1);
    }
    this.nextDemonstrator();
  }

  handlePlayerReady(playerId: string): void {
    if (this.phase !== 'result') return;
    this.readyPlayers.add(playerId);
    this.io.to(this.code).emit('game:state', this.buildState());
    const activePlayers = [...this.players.values()].filter((p) => !p.isSpectator);
    if (this.readyPlayers.size >= activePlayers.length) {
      this.advanceRound();
    }
  }

  buildState(): GameState {
    return {
      phase: this.phase,
      board: BOARD,
      robots: this.robots,
      demoRobots: this.demoRobots,
      demoMoves: [...this.demoMoves],
      demoBidCount: this.bids.find((b) => b.playerId === this.demonstratorId)?.count ?? 0,
      target: this.target,
      players: [...this.players.values()],
      bids: this.bids,
      countdown: this.countdown,
      demonstratorId: this.demonstratorId,
      hostId: this.hostId,
      roundNumber: 17 - this.deck.length,
      totalRounds: 17,
      readyPlayers: [...this.readyPlayers],
    };
  }

  private beginRound(): void {
    if (this.deck.length === 0) {
      this.phase = 'gameover';
      this.io.to(this.code).emit('game:over', { scores: [...this.players.values()] });
      this.io.to(this.code).emit('game:state', this.buildState());
      return;
    }

    this.target = this.deck.pop()!;
    this.phase = 'active';
    this.bids = [];
    this.players.forEach((p) => { p.currentBid = null; });
    this.demoRobots = { ...this.robots };
    this.demonstratorId = null;
    this.demoMoves = [];
    this.readyPlayers = new Set();
    this.pendingDemonstrators = [];
    this.clearCountdownTimer();

    this.io.to(this.code).emit('round:next', this.buildState());
  }

  private startCountdownTimer(): void {
    this.clearCountdownTimer();
    this.countdownTimer = setInterval(() => {
      this.countdown -= 1;
      this.io.to(this.code).emit('bid:countdown', { seconds: this.countdown });
      if (this.countdown <= 0) {
        this.clearCountdownTimer();
        this.startDemonstration();
      }
    }, 1000);
  }

  private clearCountdownTimer(): void {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }

  private startDemonstration(): void {
    if (this.bids.length === 0) {
      this.phase = 'result';
      this.io.to(this.code).emit('round:result', {
        winnerId: null,
        target: this.target!,
        scores: [...this.players.values()],
      });
      this.io.to(this.code).emit('game:state', this.buildState());
      this.scheduleNextRound();
      return;
    }

    this.bids.sort((a, b) => a.count - b.count);
    this.pendingDemonstrators = this.bids.map((b) => b.playerId);
    this.assignNextDemonstrator();
  }

  private assignNextDemonstrator(): void {
    if (this.pendingDemonstrators.length === 0) {
      this.phase = 'result';
      this.io.to(this.code).emit('round:result', {
        winnerId: null,
        target: this.target!,
        scores: [...this.players.values()],
      });
      this.io.to(this.code).emit('game:state', this.buildState());
      this.scheduleNextRound();
      return;
    }

    this.demonstratorId = this.pendingDemonstrators.shift()!;
    this.phase = 'demonstration';
    this.demoRobots = { ...this.robots };
    this.demoMoves = [];

    this.io.to(this.code).emit('demo:start', {
      demonstratorId: this.demonstratorId,
      bidCount: this.bids.find((b) => b.playerId === this.demonstratorId)?.count ?? 0,
    });
    this.io.to(this.code).emit('game:state', this.buildState());
  }

  private nextDemonstrator(): void {
    this.assignNextDemonstrator();
  }

  private scheduleNextRound(): void {
    this.readyPlayers = new Set();
    setTimeout(() => this.advanceRound(), RESULT_AUTO_ADVANCE_MS);
  }

  private advanceRound(): void {
    if (this.phase !== 'result') return;
    this.beginRound();
  }
}
