const WebSocket = require('ws');

const clients = new Map();

function init(server) {
  const wss = new WebSocket.Server({ server, path: '/ws' });
  wss.on('connection', (socket, request) => {
    const url = new URL(request.url, 'http://localhost');
    const clientId = url.searchParams.get('clientId') || cryptoRandomId();
    socket.clientId = clientId;
    clients.set(clientId, socket);
    socket.send(JSON.stringify({ type: 'connected', clientId }));
    socket.on('close', () => clients.delete(clientId));
    socket.on('error', () => clients.delete(clientId));
  });
}

function cryptoRandomId() {
  return (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : require('crypto').randomUUID();
}

function sendToClient(clientId, payload) {
  const socket = clients.get(clientId);
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  socket.send(JSON.stringify(payload));
}

function broadcast(payload) {
  const message = JSON.stringify(payload);
  for (const [, socket] of clients.entries()) {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(message);
    }
  }
}

function sendProgress(clientId, progress) {
  sendToClient(clientId, { type: 'transfer-progress', ...progress });
}

module.exports = { init, sendToClient, broadcast, sendProgress };
