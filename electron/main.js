import { app, BrowserWindow, session } from 'electron';
import fs from 'node:fs';
import https from 'node:https';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import selfsigned from 'selfsigned';
import { WebSocketServer } from 'ws';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEV = process.argv.includes('--dev');
const DIST = path.join(__dirname, '..', 'dist');

let mainWindow = null;
let embedded = null;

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

function roomCode(rooms) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return rooms.has(code) ? roomCode(rooms) : code;
}

function send(ws, msg) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
}

function mime(file) {
  if (file.endsWith('.html')) return 'text/html; charset=utf-8';
  if (file.endsWith('.js')) return 'text/javascript; charset=utf-8';
  if (file.endsWith('.css')) return 'text/css; charset=utf-8';
  if (file.endsWith('.json')) return 'application/json';
  if (file.endsWith('.svg')) return 'image/svg+xml';
  if (file.endsWith('.png')) return 'image/png';
  if (file.endsWith('.wasm')) return 'application/wasm';
  return 'application/octet-stream';
}

async function makeCert() {
  const pems = await selfsigned.generate([{ name: 'commonName', value: '127.0.0.1' }], {
    days: 30,
    keySize: 2048,
    algorithm: 'sha256',
  });
  return { key: pems.private, cert: pems.cert };
}

function startEmbeddedServer() {
  const rooms = new Map();
  return makeCert().then((tls) => new Promise((resolve, reject) => {
    const server = https.createServer(tls, (req, res) => {
      const url = new URL(req.url || '/', 'https://127.0.0.1');
      if (url.pathname === '/api/lan-ip') {
        res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
        res.end(JSON.stringify({ ip: lanIp() }));
        return;
      }
      let rel = decodeURIComponent(url.pathname);
      if (rel === '/') rel = '/index.html';
      const file = path.normalize(path.join(DIST, rel));
      if (!file.startsWith(DIST)) {
        res.writeHead(403);
        res.end('forbidden');
        return;
      }
      fs.readFile(file, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('not found');
          return;
        }
        res.writeHead(200, { 'content-type': mime(file) });
        res.end(data);
      });
    });

    const wss = new WebSocketServer({ server });
    wss.on('connection', (ws) => {
      ws.peerId = Math.random().toString(36).slice(2, 10);
      ws.on('message', (raw) => {
        let msg;
        try { msg = JSON.parse(String(raw)); } catch { return; }
        if (msg.type === 'create_room') {
          const code = roomCode(rooms);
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

    const tryListen = (port) => {
      server.once('error', (err) => {
        if (err.code === 'EADDRINUSE' && port < 8460) tryListen(port + 1);
        else reject(err);
      });
      server.listen(port, '0.0.0.0', () => resolve({ server, port }));
    };
    tryListen(8443);
  }));
}

function createWindow(url) {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    backgroundColor: '#05070c',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      webgl: true,
    },
  });
  mainWindow.loadURL(url);
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && (input.key === 'F11' || (input.control && input.meta && input.key.toLowerCase() === 'f'))) {
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
      event.preventDefault();
    }
  });
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.on('certificate-error', (event, _wc, url, _error, _cert, callback) => {
  if (url.startsWith('https://127.0.0.1') || url.startsWith('https://localhost')) {
    event.preventDefault();
    callback(true);
    return;
  }
  callback(false);
});

app.whenReady().then(async () => {
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(permission === 'media' || permission === 'fullscreen');
  });
  if (DEV) {
    createWindow(process.env.ELECTRON_START_URL || 'https://127.0.0.1:5173/');
    return;
  }
  embedded = await startEmbeddedServer();
  createWindow(`https://127.0.0.1:${embedded.port}/index.html`);
});

function shutdown() {
  embedded?.server.close();
  embedded = null;
}

app.on('window-all-closed', () => {
  shutdown();
  app.quit();
});

app.on('before-quit', shutdown);
