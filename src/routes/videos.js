const express = require('express');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const db = require('../db');

const router = express.Router();

const uploadDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, '..', '..', 'uploads');
const videoDir = path.join(uploadDir, 'videos');
fs.mkdirSync(videoDir, { recursive: true });

const MAX_MB = Number(process.env.VIDEO_MAX_MB) || 200;
const EXT = { 'video/mp4': 'mp4', 'video/quicktime': 'mov' };

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ')
    ? header.slice(7)
    : typeof req.query.t === 'string'
      ? req.query.t
      : null;
  if (!token) return res.status(401).json({ message: 'Token tidak ditemukan' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Token tidak valid atau kedaluwarsa' });
  }
}

async function dosenOnly(req, res, next) {
  try {
    const u = await db.get('SELECT role FROM users WHERE id = $1', [req.user.id]);
    if (!u || u.role !== 'dosen')
      return res.status(403).json({ message: 'Hanya dosen yang bisa mengelola video' });
    next();
  } catch (err) {
    next(err);
  }
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, videoDir),
    filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}.${EXT[file.mimetype] || 'mp4'}`),
  }),
  limits: { fileSize: MAX_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    EXT[file.mimetype]
      ? cb(null, true)
      : cb(Object.assign(new Error('Video harus berformat MP4 atau MOV'), { expose: true })),
});

const present = (r) => ({
  id: r.id,
  title: r.title,
  kind: r.file_path ? 'file' : 'link',
  video_url: r.file_path ? `/api/videos/${r.id}/file` : null,
  link_url: r.link_url || null,
  created_at: r.created_at,
});

const removeFile = (p) => p && fs.unlink(p, () => {});

router.get('/', auth, async (req, res, next) => {
  try {
    const rows = await db.all('SELECT id, title, file_path, link_url, created_at FROM videos ORDER BY id DESC');
    res.json(rows.map(present));
  } catch (err) {
    next(err);
  }
});

router.post('/', auth, dosenOnly, upload.single('video'), async (req, res, next) => {
  const tmp = req.file ? req.file.path : null;
  const fail = (code, message) => {
    removeFile(tmp);
    return res.status(code).json({ message });
  };

  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const link = typeof req.body.link === 'string' ? req.body.link.trim() : '';
    if (!title) return fail(400, 'Judul video wajib diisi');
    if (title.length > 120) return fail(400, 'Judul video maksimal 120 karakter');
    if (req.file && link) return fail(400, 'Pilih salah satu: video dari galeri atau tautan video');
    if (!req.file && !link) return fail(400, 'Pilih video dari galeri atau tempel tautan video');

    if (link) {
      let ok = false;
      try {
        ok = ['http:', 'https:'].includes(new URL(link).protocol);
      } catch {
        ok = false;
      }
      if (!ok || link.length > 500) return fail(400, 'Tautan video tidak valid');
    }

    const row = await db.get(
      'INSERT INTO videos (title, file_path, link_url, mime, created_by) VALUES ($1,$2,$3,$4,$5) RETURNING id, title, file_path, link_url, created_at',
      [title, req.file ? req.file.filename : null, link || null, req.file ? req.file.mimetype : null, req.user.id]
    );
    res.status(201).json(present(row));
  } catch (err) {
    removeFile(tmp);
    next(err);
  }
});

router.get('/:id/file', auth, async (req, res, next) => {
  try {
    const r = await db.get('SELECT file_path, mime FROM videos WHERE id = $1', [req.params.id]);
    if (!r || !r.file_path) return res.status(404).json({ message: 'Video tidak ditemukan' });
    const file = path.join(videoDir, path.basename(r.file_path));
    if (!fs.existsSync(file)) return res.status(404).json({ message: 'File video tidak ditemukan' });
    res.type(r.mime || 'video/mp4');
    res.sendFile(file, { headers: { 'Cache-Control': 'private, max-age=0' } });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', auth, dosenOnly, async (req, res, next) => {
  try {
    const r = await db.get('SELECT file_path FROM videos WHERE id = $1', [req.params.id]);
    if (!r) return res.status(404).json({ message: 'Video tidak ditemukan' });
    await db.query('DELETE FROM videos WHERE id = $1', [req.params.id]);
    if (r.file_path) removeFile(path.join(videoDir, path.basename(r.file_path)));
    res.json({ message: 'Video dihapus' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
