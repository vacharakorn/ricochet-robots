import type { Server } from 'socket.io';
import { GameRoom } from './GameRoom';

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export class RoomManager {
  private rooms: Map<string, GameRoom> = new Map();

  createRoom(io: Server, hostId: string, hostName: string): GameRoom {
    let code: string;
    do { code = generateCode(); } while (this.rooms.has(code));

    const room = new GameRoom(code, io, hostId, hostName);
    this.rooms.set(code, room);
    return room;
  }

  getRoom(code: string): GameRoom | undefined {
    return this.rooms.get(code);
  }

  deleteRoom(code: string): void {
    this.rooms.delete(code);
  }

  cleanupIfEmpty(code: string): void {
    const room = this.rooms.get(code);
    if (room?.isEmpty()) this.rooms.delete(code);
  }
}
