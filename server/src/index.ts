import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import type { RobotColor, Direction } from '../../shared/types';
import { RoomManager } from './RoomManager';

const app = express();
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

const rooms = new RoomManager();
const socketRoom = new Map<string, string>(); // socketId → roomCode

app.get('/health', (_req, res) => { res.json({ ok: true }); });

io.on('connection', (socket) => {
  console.log('connect', socket.id);

  socket.on('room:create', ({ playerName }: { playerName: string }) => {
    const room = rooms.createRoom(io, socket.id, playerName);
    socket.join(room.code);
    socketRoom.set(socket.id, room.code);
    socket.emit('room:joined', {
      roomCode: room.code,
      gameState: room.buildState(),
      playerId: socket.id,
    });
  });

  socket.on('room:join', ({ roomCode, playerName }: { roomCode: string; playerName: string }) => {
    const room = rooms.getRoom(roomCode.toUpperCase());
    if (!room) {
      socket.emit('room:error', { message: 'Room not found.' });
      return;
    }
    const asSpectator = room.currentPhase !== 'waiting';
    socket.join(roomCode.toUpperCase());
    socketRoom.set(socket.id, roomCode.toUpperCase());
    room.addPlayer(socket.id, playerName, asSpectator);
    socket.emit('room:joined', {
      roomCode: roomCode.toUpperCase(),
      gameState: room.buildState(),
      playerId: socket.id,
    });
  });

  socket.on('room:start', () => {
    const code = socketRoom.get(socket.id);
    const room = code ? rooms.getRoom(code) : undefined;
    if (!room) return;
    if (room.hostPlayerId !== socket.id) {
      socket.emit('room:error', { message: 'Only the host can start the game.' });
      return;
    }
    room.startGame();
    io.to(code!).emit('game:state', room.buildState());
  });

  socket.on('bid:announce', ({ count }: { count: number }) => {
    const code = socketRoom.get(socket.id);
    const room = code ? rooms.getRoom(code) : undefined;
    room?.handleBid(socket.id, count);
  });

  socket.on('demo:move', ({ robot, direction }: { robot: RobotColor; direction: Direction }) => {
    const code = socketRoom.get(socket.id);
    const room = code ? rooms.getRoom(code) : undefined;
    room?.handleDemoMove(socket.id, robot, direction);
  });

  socket.on('demo:undo', () => {
    const code = socketRoom.get(socket.id);
    const room = code ? rooms.getRoom(code) : undefined;
    room?.handleDemoUndo(socket.id);
  });

  socket.on('demo:submit', () => {
    const code = socketRoom.get(socket.id);
    const room = code ? rooms.getRoom(code) : undefined;
    room?.handleDemoSubmit(socket.id);
  });

  socket.on('demo:forfeit', () => {
    const code = socketRoom.get(socket.id);
    const room = code ? rooms.getRoom(code) : undefined;
    room?.handleDemoForfeit(socket.id);
  });

  socket.on('demo:forceStart', () => {
    const code = socketRoom.get(socket.id);
    const room = code ? rooms.getRoom(code) : undefined;
    room?.handleForceStart(socket.id);
  });

  socket.on('demo:forceSkip', () => {
    const code = socketRoom.get(socket.id);
    const room = code ? rooms.getRoom(code) : undefined;
    room?.handleForceSkip(socket.id);
  });

  socket.on('player:ready', () => {
    const code = socketRoom.get(socket.id);
    const room = code ? rooms.getRoom(code) : undefined;
    room?.handlePlayerReady(socket.id);
  });

  socket.on('disconnect', () => {
    console.log('disconnect', socket.id);
    const code = socketRoom.get(socket.id);
    if (code) {
      const room = rooms.getRoom(code);
      room?.removePlayer(socket.id);
      rooms.cleanupIfEmpty(code);
      socketRoom.delete(socket.id);
    }
  });
});

const PORT = process.env.PORT ?? 3001;
httpServer.listen(PORT, () => console.log(`Server listening on :${PORT}`));
