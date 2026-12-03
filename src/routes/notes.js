const express = require('express');
const mongoose = require('mongoose');
const Note = require('../models/note');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

router.get('/', async (req, res) => {
  const filter = { ownerId: req.user.sub };
  const notes = await Note.find(filter).sort({ createdAt: -1 });
  res.json(notes);
});

router.post('/', async (req, res) => {
  const { title, content } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Thiếu tiêu đề ghi chú' });
  }
  const note = await Note.create({
    ownerId: req.user.sub,
    title: title.trim(),
    content: typeof content === 'string' ? content : ''
  });
  res.status(201).json(note);
});

router.get('/:id', async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Không tìm thấy ghi chú' });
  const note = await Note.findOne({ _id: req.params.id, ownerId: req.user.sub });
  if (!note) return res.status(404).json({ error: 'Không tìm thấy ghi chú' });
  res.json(note);
});

router.put('/:id', async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Không tìm thấy ghi chú' });
  const update = {};
  if (typeof req.body?.title === 'string' && req.body.title.trim()) update.title = req.body.title.trim();
  if (typeof req.body?.content === 'string') update.content = req.body.content;
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, ownerId: req.user.sub },
    update,
    { new: true }
  );
  if (!note) return res.status(404).json({ error: 'Không tìm thấy ghi chú' });
  res.json(note);
});

router.delete('/:id', async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Không tìm thấy ghi chú' });
  const note = await Note.findOneAndDelete({ _id: req.params.id, ownerId: req.user.sub });
  if (!note) return res.status(404).json({ error: 'Không tìm thấy ghi chú' });
  res.json({ deleted: true, id: note._id });
});


const multer = require('multer');
const { BUCKET, supabase } = require('../storage');
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } });

router.post('/:id/attachment', upload.single('file'), async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Không tìm thấy ghi chú' });
  const note = await Note.findOne({ _id: req.params.id, ownerId: req.user.sub });
  if (!note) return res.status(404).json({ error: 'Không tìm thấy ghi chú' });
  if (!req.file) return res.status(400).json({ error: 'Thiếu tệp (trường file)' });

  const safeName = req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${req.user.sub}/${note._id}/${Date.now()}-${safeName}`;
  const { error } = await supabase().storage.from(BUCKET).upload(path, req.file.buffer, {
    contentType: req.file.mimetype,
  });
  if (error) return res.status(502).json({ error: 'Tải lên thất bại: ' + error.message });

  note.attachments.push({ path, name: req.file.originalname, size: req.file.size });
  await note.save();
  res.status(201).json({ path, name: req.file.originalname, size: req.file.size });
});

module.exports = router;
