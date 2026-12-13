const express = require('express');
const os = require('os');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const notesRoutes = require('./routes/notes');
const { register, metricsMiddleware } = require('./metrics');
mongoose.set('sanitizeFilter', true);

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(metricsMiddleware);
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  res.json({ message: 'Notes API', host: os.hostname() });
});


});

app.use('/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false }), authRoutes);
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false }), authRoutes);
app.get('/health',(req,res)=>{const dbUp=mongoose.connection.readyState===1;res.status(dbUp?200:503).json({status:dbUp?'ok':'degraded',db:dbUp?'up':'down',uptimeSec:Math.round(process.uptime()),version:process.env.VERCEL_GIT_COMMIT_SHA?.slice(0,7)||'local'});});
app.use('/notes', notesRoutes);
app.use('/api/notes', notesRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Lỗi máy chủ nội bộ' });
});

module.exports = app;
