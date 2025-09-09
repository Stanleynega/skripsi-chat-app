require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

// biar controller bisa emit socket.io
app.use((req, res, next) => { req.io = io; next(); });

// test route
app.get('/', (req, res) => { res.send('Backend berjalan!'); });

// auth routes (sudah ada)
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// ⬇️ baru: chat & companies
const chatRoutes = require('./routes/chatRoutes');
app.use('/api/chat', chatRoutes);

const companyRoutes = require('./routes/companyRoutes');
app.use('/api/companies', companyRoutes);

const ownerChatRoutes = require('./routes/ownerChatRoutes');
app.use('/api/chat/owner', ownerChatRoutes);

const ownerAccountRoutes = require("./routes/ownerAccountRoutes");
app.use("/api/owner/account", ownerAccountRoutes);

const keywordRoutes = require('./routes/keywordRoutes');
app.use('/api', keywordRoutes);

// konek DB
connectDB();

// socket.io: biar admin join "room" perusahaan
io.on('connection', (socket) => {
  console.log('Socket connected', socket.id);

  // owner (admin) join room perusahaan
  socket.on('join-company', (companyId) => {
    socket.join(String(companyId));
  });

  socket.on('disconnect', () => console.log('Socket disconnected', socket.id));
});

server.listen(process.env.PORT, () => {
  console.log(`Server berjalan di http://localhost:${process.env.PORT}`);
});
