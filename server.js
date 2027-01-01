const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

function sendCount(code) {
  const room = io.sockets.adapter.rooms.get(code);
  io.to(code).emit('count', room ? room.size : 0);
}

io.on('connection', (socket) => {
  socket.on('join', (code) => {
    if (socket.data.room === code) { sendCount(code); return; }
    const old = socket.data.room;
    if (old) {
      socket.leave(old);
      socket.to(old).emit('left');
      sendCount(old);
    }
    socket.join(code);
    socket.data.room = code;
    socket.to(code).emit('joined');
    sendCount(code);
  });

  socket.on('video', (data) => {
    socket.to(socket.data.room).emit('video', data);
  });

  socket.on('chat', (msg) => {
    socket.to(socket.data.room).emit('chat', msg);
  });

  socket.on('disconnect', () => {
    const code = socket.data.room;
    if (code) {
      socket.to(code).emit('left');
      sendCount(code);
    }
  });
});

server.listen(process.env.PORT || 3000, () => console.log('running'));
