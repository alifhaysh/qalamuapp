const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

async function dosenOnly(req, res, next) {
  try {
    const u = await db.get('SELECT role FROM users WHERE id = $1', [req.user.id]);
    if (!u || u.role !== 'dosen')
      return res.status(403).json({ message: 'Akses khusus dosen' });
    next();
  } catch (err) {
    next(err);
  }
}

router.get('/students', dosenOnly, async (req, res, next) => {
  try {
    const rows = await db.all(
      `SELECT u.id, u.name, u.email, u.username,
              COUNT(c.id)::int AS total_corrections,
              ROUND(AVG(c.score))::int AS average_score
       FROM users u
       LEFT JOIN corrections c ON c.user_id = u.id
       WHERE u.role = 'siswa'
       GROUP BY u.id
       ORDER BY u.id DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get('/students/:id/corrections', dosenOnly, async (req, res, next) => {
  try {
    const rows = await db.all(
      `SELECT id, recognized_text, corrected_text, score, feedback, created_at
       FROM corrections WHERE user_id = $1 ORDER BY id DESC LIMIT 20`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
