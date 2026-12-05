const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { rateLimit } = require('express-rate-limit');
const db = require('../db');
const auth = require('../middleware/auth');
const { analyzeHandwriting } = require('../services/correction');

const router = express.Router();
router.use(auth);

function present(r) {
  let mistakes = [];
  try {
    mistakes = r.mistakes ? JSON.parse(r.mistakes) : [];
  } catch {
    mistakes = [];
  }
  return { ...r, mistakes, image_url: `/api/corrections/${r.id}/image` };
}

const uploadDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const correctionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.user.id),
  handler: (req, res) =>
    res.status(429).json({ message: 'Terlalu banyak permintaan koreksi. Coba lagi beberapa menit lagi.' }),
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)
      ? cb(null, true)
      : cb(Object.assign(new Error('Hanya JPG, PNG, atau WEBP'), { expose: true })),
});

router.post('/', correctionLimiter, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Foto tulisan wajib diunggah (field: image)' });

  try {
    const result = await analyzeHandwriting(req.file.buffer, req.file.mimetype);

    const ext = req.file.mimetype.split('/')[1];
    const filename = `${crypto.randomUUID()}.${ext}`;
    fs.writeFileSync(path.join(uploadDir, filename), req.file.buffer);

    const created = await db.get(
      `INSERT INTO corrections
         (user_id, image_path, recognized_text, corrected_text, feedback, score, total_words, correct_words, mistakes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [
        req.user.id, filename, result.recognized_text, result.corrected_text, result.feedback, result.score,
        result.total_words, result.correct_words, JSON.stringify(result.mistakes),
      ]
    );

    res.status(201).json({ id: created.id, image_url: `/api/corrections/${created.id}/image`, ...result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memproses koreksi tulisan' });
  }
});

router.get('/', async (req, res, next) => {
  try {
    const rows = (
      await db.all(
        `SELECT id, image_path, recognized_text, corrected_text, feedback, score,
                total_words, correct_words, mistakes, created_at
         FROM corrections WHERE user_id = $1 ORDER BY id DESC`,
        [req.user.id]
      )
    ).map(present);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get('/:id/image', async (req, res, next) => {
  try {
    const r = await db.get(
      'SELECT image_path FROM corrections WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (!r) return res.status(404).json({ message: 'Data tidak ditemukan' });
    const file = path.join(uploadDir, path.basename(r.image_path));
    if (!fs.existsSync(file)) return res.status(404).json({ message: 'Foto tidak ditemukan' });
    res.sendFile(file, { headers: { 'Cache-Control': 'private, max-age=0' } });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const r = await db.get(
      'SELECT * FROM corrections WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (!r) return res.status(404).json({ message: 'Data tidak ditemukan' });
    res.json(present(r));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const row = await db.get(
      'SELECT image_path FROM corrections WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    const del = await db.query(
      'DELETE FROM corrections WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (!row || !del.rowCount) return res.status(404).json({ message: 'Data tidak ditemukan' });
    fs.unlink(path.join(uploadDir, path.basename(row.image_path)), () => {});
    res.json({ message: 'Riwayat dihapus' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
