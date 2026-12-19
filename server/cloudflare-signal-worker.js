// Tiny WebRTC signaling relay for Rally & Touge 3D.
// Same protocol as server/signaling.js: create_room, join_room, signal.
// Game telemetry stays peer-to-peer and never touches this Worker.

const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

export class SignalRoom {
  constructor() {
    this.rooms = new Map();
    this.sockets = new Map();
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Rally & Touge signaling relay', { status: 200 });
    }
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    server.accept();
    const peerId = crypto.randomUUID().slice(0, 8);
    this.sockets.set(peerId, { ws: server, peerId, roomCode: '', role: '', slot: 0 });
    server.addEventListener('message', (event) => this.onMessage(peerId, event.data));
    server.addEventListener('close', () => this.onClose(peerId));
    server.addEventListener('error', () => this.onClose(peerId));
    return new Response(null, { status: 101, webSocket: client });
  }

  onMessage(peerId, raw) {
    const peer = this.sockets.get(peerId);
    if (!peer) return;
    let msg;
    try { msg = JSON.parse(String(raw)); } catch { return; }

    if (msg.type === 'create_room') {
      const roomCode = this.makeRoomCode();
      this.rooms.set(roomCode, { hostId: peerId, peers: new Map() });
      peer.roomCode = roomCode;
      peer.role = 'host';
      this.send(peer.ws, { type: 'room_created', roomCode });
      return;
    }

    if (msg.type === 'join_room') {
      const roomCode = String(msg.roomCode || '').toUpperCase();
      const room = this.rooms.get(roomCode);
      if (!room) return this.send(peer.ws, { type: 'error', message: 'room_missing' });
      if (room.peers.size >= 2) return this.send(peer.ws, { type: 'error', message: 'room_full' });
      const slot = room.peers.has(1) ? 2 : 1;
      peer.roomCode = roomCode;
      peer.role = 'phone';
      peer.slot = slot;
      room.peers.set(slot, peerId);
      const joined = {
        type: 'peer_joined',
        peerId,
        slot,
        hostPeerId: room.hostId,
        device: msg.device === 'ios' ? 'ios' : 'android',
      };
      this.send(this.sockets.get(room.hostId)?.ws, joined);
      this.send(peer.ws, joined);
      return;
    }

    if (msg.type === 'signal') {
      const room = this.rooms.get(String(msg.roomCode || '').toUpperCase());
      if (!room) return;
      const targetId = msg.targetId === room.hostId
        ? room.hostId
        : [...room.peers.values()].find((id) => id === msg.targetId);
      this.send(this.sockets.get(targetId)?.ws, {
        type: 'signal',
        roomCode: room.hostId ? msg.roomCode : msg.roomCode,
        targetId: msg.targetId,
        payload: msg.payload,
      });
    }
  }

  onClose(peerId) {
    const peer = this.sockets.get(peerId);
    this.sockets.delete(peerId);
    if (!peer?.roomCode) return;
    const room = this.rooms.get(peer.roomCode);
    if (!room) return;
    if (peer.role === 'host') {
      for (const id of room.peers.values()) this.sockets.get(id)?.ws.close();
      this.rooms.delete(peer.roomCode);
      return;
    }
    if (peer.slot) room.peers.delete(peer.slot);
  }

  makeRoomCode() {
    let code = '';
    for (let i = 0; i < 4; i++) code += ROOM_ALPHABET[Math.floor(Math.random() * ROOM_ALPHABET.length)];
    return this.rooms.has(code) ? this.makeRoomCode() : code;
  }

  send(ws, msg) {
    if (ws) ws.send(JSON.stringify(msg));
  }
}

export default {
  async fetch(request, env) {
    const id = env.SIGNAL_ROOM.idFromName('lobby');
    return env.SIGNAL_ROOM.get(id).fetch(request);
  },
};
