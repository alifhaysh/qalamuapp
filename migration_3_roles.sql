-- Jalankan sekali di Query Tool pgAdmin 4 pada database `qalamu`
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
UPDATE users SET role = 'siswa' WHERE role = 'user';
ALTER TABLE users ALTER COLUMN role SET DEFAULT 'siswa';
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('siswa', 'dosen', 'admin'));
