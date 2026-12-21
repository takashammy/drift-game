import QRCode from 'qrcode';

const STUN = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
const STALE_MS = 500;
const TEL_MS = 50;

export function createRtcHost({ onInput, onStatus } = {}) {
  const peers = new Map();
  let socket = null;
  let roomCode = '';
  let hostPeerId = '';
  let pairingUrl = '';
  let roomWait = null;

  function status() {
    const slots = { 1: slotStatus(1), 2: slotStatus(2) };
    onStatus?.({ roomCode, pairingUrl, slots });
    return { roomCode, pairingUrl, slots };
  }

  function slotStatus(slot) {
    const peer = [...peers.values()].find((item) => item.slot === slot);
    if (!peer) return { state: 'waiting', device: '' };
    const open = peer.channel?.readyState === 'open';
    const live = open && peer.lastPacket && performance.now() - peer.lastPacket < STALE_MS;
    const state = live ? 'connected' : open ? 'stale' : 'pairing';
    return { state, device: peer.device || '' };
  }

  async function start() {
    const signalUrl = resolveSignalUrl();
    socket = new WebSocket(signalUrl);
    await onceOpen(socket);
    socket.addEventListener('message', (event) => onSignalMessage(JSON.parse(event.data)));
    const ready = new Promise((resolve) => { roomWait = resolve; });
    socket.send(JSON.stringify({ type: 'create_room' }));
    status();
    await ready;
  }

  async function onSignalMessage(msg) {
    if (msg.type === 'room_created') {
      roomCode = msg.roomCode;
      pairingUrl = await buildPairingUrl(roomCode);
      status();
      roomWait?.();
      roomWait = null;
      return;
    }
    if (msg.type === 'peer_joined') {
      hostPeerId = msg.hostPeerId || hostPeerId;
      await acceptPeer(msg.peerId, msg.slot, msg.device);
      status();
      return;
    }
    if (msg.type === 'signal') {
      const peer = peers.get(msg.payload?.from) || [...peers.values()].find((item) => item.pc.signalingState !== 'stable') || [...peers.values()][0];
      if (!peer) return;
      if (msg.payload?.sdp) {
        await peer.pc.setRemoteDescription(msg.payload.sdp);
        while (peer.pendingIce.length) await peer.pc.addIceCandidate(peer.pendingIce.shift());
      }
      if (msg.payload?.candidate) {
        if (peer.pc.remoteDescription) await peer.pc.addIceCandidate(msg.payload.candidate);
        else peer.pendingIce.push(msg.payload.candidate);
      }
    }
  }

  async function acceptPeer(peerId, slot, device) {
    const pc = new RTCPeerConnection(STUN);
    const channel = pc.createDataChannel('input', { ordered: false, maxRetransmits: 0 });
    const peer = { peerId, slot, pc, channel, device: device || '', lastPacket: 0, lastTel: 0, pendingIce: [], pingTs: 0 };
    peers.set(peerId, peer);
    bindChannel(peer, channel);
    pc.onicecandidate = (event) => {
      if (event.candidate) sendSignal(peerId, { candidate: event.candidate, from: hostPeerId });
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected' || pc.connectionState === 'closed') {
        dropPeer(peerId);
      }
    };
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    sendSignal(peerId, { sdp: pc.localDescription, from: hostPeerId });
  }

  function bindChannel(peer, channel) {
    peer.channel = channel;
    channel.binaryType = 'arraybuffer';
    channel.onopen = () => status();
    channel.onclose = () => dropPeer(peer.peerId);
    channel.onmessage = (event) => {
      if (typeof event.data === 'string') {
        try {
          const msg = JSON.parse(event.data);
          if (msg.t === 'ping') {
            peer.pingTs = msg.ts;
            if (peer.channel?.readyState === 'open') {
              peer.channel.send(JSON.stringify({ t: 'pong', pingEchoTs: msg.ts }));
            }
          }
        } catch { /* ignore malformed phone messages */ }
        return;
      }
      if (!(event.data instanceof ArrayBuffer) || event.data.byteLength < 8) return;
      const view = new Int16Array(event.data);
      peer.lastPacket = performance.now();
      onInput?.(peer.slot, {
        steer: view[0] / 32767,
        throttle: view[1] / 32767,
        brake: view[2] / 32767,
        handbrake: view[3] / 32767,
        isGyro: view.length >= 5 ? view[4] !== 0 : true,
        deadzoneDeg: view.length >= 6 && view[5] > 0 ? view[5] / 10 : 2.5,
      });
      status();
    };
  }

  function dropPeer(peerId) {
    const peer = peers.get(peerId);
    if (!peer) return;
    peer.channel?.close();
    peer.pc.close();
    peers.delete(peerId);
    onInput?.(peer.slot, null);
    status();
  }

  function sendSignal(targetId, payload) {
    socket?.send(JSON.stringify({ type: 'signal', roomCode, targetId, payload }));
  }

  function sendTelemetry(slot, packet) {
    const peer = [...peers.values()].find((item) => item.slot === slot);
    if (!peer || peer.channel?.readyState !== 'open') return;
    const now = performance.now();
    if (now - peer.lastTel < TEL_MS) return;
    peer.lastTel = now;
    peer.channel.send(JSON.stringify({ ...packet, pingEchoTs: peer.pingTs }));
  }

  function sendHaptic(slot, kind, intensity) {
    const peer = [...peers.values()].find((item) => item.slot === slot);
    if (!peer || peer.channel?.readyState !== 'open') return;
    peer.channel.send(JSON.stringify({ t: 'hap', kind, intensity }));
  }

  function tick() {
    for (const peer of peers.values()) {
      if (peer.lastPacket && performance.now() - peer.lastPacket > STALE_MS) {
        onInput?.(peer.slot, { steer: 0, throttle: 0, brake: 0, handbrake: 0, stale: true });
      }
    }
  }

  async function renderQr(canvas) {
    if (!pairingUrl || !canvas) return;
    await QRCode.toCanvas(canvas, pairingUrl, { width: 220, margin: 1, color: { dark: '#081018', light: '#f4f7fb' } });
  }

  return { start, sendTelemetry, sendHaptic, tick, renderQr, status };
}

function resolveSignalUrl() {
  if (import.meta.env.VITE_SIGNAL_URL) return import.meta.env.VITE_SIGNAL_URL;
  // Match the page protocol so an HTTPS phone session opens wss://, not ws://.
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${location.host}/ws-signal`;
}

async function buildPairingUrl(roomCode) {
  const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!local) {
    const path = location.pathname.endsWith('.html')
      ? location.pathname.replace(/[^/]+$/, '')
      : location.pathname.replace(/\/?$/, '/');
    return `${location.origin}${path}controller.html?room=${roomCode}`;
  }
  let host = location.hostname;
  try {
    const res = await fetch('/api/lan-ip');
    const data = await res.json();
    if (data.ip) host = data.ip;
  } catch {
    host = location.hostname;
  }
  const port = location.port ? `:${location.port}` : '';
  return `${location.protocol}//${host}${port}/controller.html?room=${roomCode}`;
}

function onceOpen(socket) {
  return new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
}
