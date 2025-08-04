const express = require('express');
const cors = require('cors');
require('dotenv').config();
const http = require('http');
const { Server } = require("socket.io");
const db = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const commentRoutes = require('./routes/commentRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const userRoutes = require('./routes/userRoutes');
const reportRoutes = require('./routes/reportRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const technicianRoutes = require('./routes/technicianRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const websocketSessionRoutes = require('./routes/websocketSessionRoutes');
const customerRoutes = require('./routes/customerRoutes');
const faqRoutes = require('./routes/faqRoutes');
const onlineStatusRoutes = require('./routes/onlineStatusRoutes');
const WebsocketSession = require('./models/websocketSessionModel');
const UserOnlineStatus = require('./models/userOnlineStatusModel');
const slaPolicyRoutes = require('./routes/slaPolicyRoutes');
const path = require('path');
const { startSlaCheckJob } = require('./services/slaChecker');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});
app.set('socketio', io);

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Xử lý kết nối Socket.IO
io.on('connection', (socket) => {
  console.log('Một người dùng đã kết nối:', socket.id);

  // Khi đăng ký user
  socket.on('register_user', async (userId) => {
    await WebsocketSession.createOrUpdate({ session_id: socket.id, user_id: userId, socket_id: socket.id });
    await UserOnlineStatus.setOnline(userId, socket.id);
    socket.join(`user_${userId}`);
    // PHÁT SỰ KIỆN CHO ADMIN
    io.emit('websocket_sessions_updated');
  });

  // Khi ngắt kết nối
  socket.on('disconnect', async () => {
    await WebsocketSession.deactivate(socket.id);
    await UserOnlineStatus.setOfflineBySocketId(socket.id);
    io.emit('websocket_sessions_updated');
  });

  socket.on('join_ticket_room', (ticketId) => {
    socket.join(`ticket_${ticketId}`);
    console.log(`Socket ${socket.id} đã tham gia phòng ticket_${ticketId}`);
  });

  socket.on('leave_ticket_room', (ticketId) => {
    socket.leave(`ticket_${ticketId}`);
    console.log(`Socket ${socket.id} đã rời khỏi phòng ticket_${ticketId}`);
  });

  // Khi client join phòng user
  socket.on('join_user_room', (roomName) => {
    socket.join(roomName);
    console.log(`Socket ${socket.id} joined room ${roomName}`);
  });

  socket.on('disconnect', async () => {
    await WebsocketSession.deactivate(socket.id);
    await UserOnlineStatus.setOfflineBySocketId(socket.id);
    socket.broadcast.emit('user_offline', { socketId: socket.id });
    console.log('Người dùng đã ngắt kết nối:', socket.id);
  });
});

// Route kiểm tra server
app.get('/', (req, res) => {
  res.send('API Server is running...');
});

// Sử dụng các routes
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/technicians', technicianRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/websocket-sessions', websocketSessionRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/online-status', onlineStatusRoutes);
app.use('/api/sla-policies', slaPolicyRoutes);
// Khởi động tác vụ kiểm tra SLA
startSlaCheckJob();

const PORT = process.env.PORT || 5001;

// KHÔI PHỤC LOGIC KHỞI ĐỘNG GỐC
db.getConnection()
  .then(connection => {
    console.log('✅ Kết nối đến CSDL thành công');
    connection.release();
    server.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
    });
  })
  .catch(error => {
    console.error('❌ Không thể kết nối đến CSDL:', error);
    process.exit(1);
  });