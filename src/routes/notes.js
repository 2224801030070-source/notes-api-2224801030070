const express = require('express');
const mongoose = require('mongoose');
const Note = require('../models/note');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Chỉ lấy ghi chú của chính người dùng đang đăng nhập
router.get('/', async (req, res) => {
  const notes = await Note.find({ ownerId: req.user.sub }).sort({ createdAt: -1 });
  res.json(notes);
});

router.post('/', async (req, res) => {
  const { title, content } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Thiếu tiêu đề ghi chú' });
  }
  const safeContent = typeof content === 'string' ? content : '';
  const note = await Note.create({
    ownerId: req.user.sub,
    title: title.trim(),
    content: safeContent
  });
  res.status(201).json(note);
});

router.get('/:id', async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'ID không hợp lệ' });
  const note = await Note.findById(req.params.id);
  if (!note) return res.status(404).json({ error: 'Không tìm thấy ghi chú' });
  if (note.ownerId.toString() !== req.user.sub) {
    return res.status(403).json({ error: 'Không có quyền truy cập ghi chú này' });
  }
  res.json(note);
});

router.put('/:id', async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'ID không hợp lệ' });
  const note = await Note.findById(req.params.id);
  if (!note) return res.status(404).json({ error: 'Không tìm thấy ghi chú' });
  if (note.ownerId.toString() !== req.user.sub) {
    return res.status(403).json({ error: 'Không có quyền sửa ghi chú này' });
  }
  if (typeof req.body?.title === 'string' && req.body.title.trim()) {
    note.title = req.body.title.trim();
  }
  if (typeof req.body?.content === 'string') {
    note.content = req.body.content;
  }
  await note.save();
  res.json(note);
});

router.delete('/:id', async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: 'ID không hợp lệ' });
  const note = await Note.findById(req.params.id);
  if (!note) return res.status(404).json({ error: 'Không tìm thấy ghi chú' });
  if (note.ownerId.toString() !== req.user.sub) {
    return res.status(403).json({ error: 'Không có quyền xóa ghi chú này' });
  }
  await note.deleteOne();
  res.json({ deleted: true, id: note._id });
});

module.exports = router;
