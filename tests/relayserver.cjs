// a local MQTT message service for tests/r1571relay.mjs (the game is pointed at it with &mq=ws://127.0.0.1:8883).
// Needs `npm i aedes@0.51 ws`. It speaks MQTT over WebSockets, as the public services the relay uses do.
const aedes = require('aedes')();
const { WebSocketServer, createWebSocketStream } = require('ws');
const wss = new WebSocketServer({ port: 8883, handleProtocols: p => (p.has('mqtt') ? 'mqtt' : false) });
wss.on('connection', ws => aedes.handle(createWebSocketStream(ws)));
console.log('up');
