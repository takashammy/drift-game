// WebRTC signaling relay for the QR pairing handshake only.
// Game telemetry never touches this process.
//
// Local: `npm run signal` plus Vite proxy `/ws-signal` and `/api/lan-ip`.
// Self-hosted HTTPS: terminate TLS in front of Vite preview or a static host,
// proxy `/ws-signal` to this server, and keep the page on https:// so iOS/Android
// expose DeviceOrientation. Optional `VITE_SIGNAL_URL` overrides the socket URL
// when the relay is on another origin (use wss:// in production).

import http from 'node:http';
import os from 'node:os';
import { WebSocketServer } from 'ws';

const PORT = Number(process.env.SIGNAL_PORT || 8787);
const rooms = new Map();

function lanIp() {
  const found = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list || []) {
      if ((net.family === 'IPv4' || net.family === 4) && !net.internal) found.push(net.address);
    }
  }
  return (
    found.find((ip) => ip.startsWith('192.168.')) ||
    found.find((ip) => ip.startsWith('10.')) ||
    found.find((ip) => /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)) ||
    found[0] ||
    '127.0.0.1'
  );
}

function roomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return rooms.has(code) ? roomCode() : code;
}

function send(ws, msg) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
}

function peerId() {
  return Math.random().toString(36).slice(2, 10);
}

const server = http.createServer((req, res) => {
  if (req.url === '/api/lan-ip') {
    res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
    res.end(JSON.stringify({ ip: lanIp() }));
    return;
  }
  res.writeHead(404);
  res.end('not found');
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  ws.peerId = peerId();
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(String(raw)); } catch { return; }
    if (msg.type === 'create_room') {
      const code = roomCode();
      rooms.set(code, { host: ws, peers: new Map() });
      ws.roomCode = code;
      ws.role = 'host';
      send(ws, { type: 'room_created', roomCode: code });
      return;
    }
    if (msg.type === 'join_room') {
      const room = rooms.get(String(msg.roomCode || '').toUpperCase());
      if (!room) return send(ws, { type: 'error', message: 'room_missing' });
      if (room.peers.size >= 2) return send(ws, { type: 'error', message: 'room_full' });
      const slot = room.peers.has(1) ? 2 : 1;
      ws.roomCode = room.host.roomCode;
      ws.role = 'phone';
      ws.slot = slot;
      ws.device = msg.device === 'ios' ? 'ios' : 'android';
      room.peers.set(slot, ws);
      const joined = { type: 'peer_joined', peerId: ws.peerId, slot, hostPeerId: room.host.peerId, device: ws.device };
      send(room.host, joined);
      send(ws, joined);
      return;
    }
    if (msg.type === 'signal') {
      const room = rooms.get(String(msg.roomCode || '').toUpperCase());
      if (!room) return;
      const target = msg.targetId === room.host.peerId
        ? room.host
        : [...room.peers.values()].find((peer) => peer.peerId === msg.targetId);
      send(target, { type: 'signal', roomCode: room.host.roomCode, targetId: msg.targetId, payload: msg.payload });
    }
  });
  ws.on('close', () => {
    const room = rooms.get(ws.roomCode);
    if (!room) return;
    if (ws.role === 'host') {
      for (const peer of room.peers.values()) peer.close();
      rooms.delete(ws.roomCode);
      return;
    }
    if (ws.slot) room.peers.delete(ws.slot);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`signaling on ${PORT} lan ${lanIp()}`);
});
