const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

io.on('connection', (socket) => {
  socket.on('join', (code) => {
    socket.join(code);
    socket.data.room = code;
  });
  // مزامنة الفيديو: تشغيل، إيقاف، تقديم
  socket.on('video', (data) => {
    socket.to(socket.data.room).emit('video', data);
  });
  // الدردشة
  socket.on('chat', (msg) => {
    socket.to(socket.data.room).emit('chat', msg);
  });
});

server.listen(3000, () => console.log('http://localhost:3000'));
