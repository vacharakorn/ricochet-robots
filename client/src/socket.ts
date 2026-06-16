import { io, Socket } from 'socket.io-client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const URL = (import.meta as any).env?.VITE_SERVER_URL ?? '';

export const socket: Socket = io(URL, { autoConnect: false });
