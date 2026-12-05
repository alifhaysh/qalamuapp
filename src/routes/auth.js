const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const db = require('../db');

const router = express.Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({ message: 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.' }),
});
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ['siswa', 'dosen'];
const sign = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/register', async (req, res, next) => {
  try {
    const { name: rawName, email: rawEmail, password, role: rawRole, admin_code } = req.body;
    if (typeof rawName !== 'string' || typeof rawEmail !== 'string' || typeof password !== 'string')
      return res.status(400).json({ message: 'Nama, email, dan kata sandi wajib diisi' });
    const name = rawName.trim();
    const email = rawEmail.trim();
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Nama, email, dan kata sandi wajib diisi' });
    if (!EMAIL_RE.test(email))
      return res.status(400).json({ message: 'Format email tidak valid' });
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password))
      return res.status(400).json({
        message: 'Kata sandi minimal 8 karakter, mengandung 1 huruf besar dan 1 angka',
      });

    const role = rawRole === undefined || rawRole === '' || rawRole === 'user' ? 'siswa' : rawRole;
    if (!ROLES.includes(role)) return res.status(400).json({ message: "Peran harus 'siswa' atau 'dosen'" });
    if (role === 'dosen' && process.env.DOSEN_CODE) {
      if (typeof admin_code !== 'string' || admin_code !== process.env.DOSEN_CODE)
        return res.status(403).json({ message: 'Kode dosen salah' });
    }

    const exists = await db.get('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (exists) return res.status(409).json({ message: 'Email sudah terdaftar' });

    const hash = bcrypt.hashSync(password, 10);
    const created = await db.get(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING id',
      [name, email.toLowerCase(), hash, role]
    );
    const user = { id: created.id, email: email.toLowerCase() };

    res.status(201).json({
      message: 'Akun dibuat.',
      token: sign(user),
      user: { id: user.id, name, email: user.email, role },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { email, password, role: wantedRole } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password)
      return res.status(400).json({ message: 'Email dan kata sandi wajib diisi' });

    const user = await db.get('SELECT * FROM users WHERE email = $1', [email.trim().toLowerCase()]);
    if (!user || !bcrypt.compareSync(password, user.password_hash))
      return res.status(401).json({ message: 'Email atau kata sandi salah' });

    const normalizedWanted = wantedRole === 'user' ? 'siswa' : wantedRole;
    if (normalizedWanted !== undefined && normalizedWanted !== user.role)
      return res.status(403).json({
        message: `Akun ini terdaftar sebagai "${user.role}". Pilih peran "${user.role}" saat masuk.`,
      });

    res.json({
      token: sign(user),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        gender: user.gender,
        role: user.role,
        profile_complete: user.role !== 'siswa' || !!(user.username && user.gender),
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
