const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const notesRoutes = require('./routes/notes');

const app = express();

// Bảo vệ HTTP headers
app.use(helmet());

// Giới hạn tần suất request chống brute-force / DoS
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);

// Giới hạn kích thước body JSON để tránh payload quá lớn
app.use(express.json({ limit: '100kb' }));

// Kết nối MongoDB nếu có MONGODB_URI
if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log('Đã kết nối MongoDB'))
    .catch((err) => console.error('Lỗi kết nối MongoDB:', err.message));
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/auth', authRoutes);
app.use('/api/auth', authRoutes);
app.use('/notes', notesRoutes);
app.use('/api/notes', notesRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Lỗi máy chủ nội bộ' });
});

module.exports = app;
