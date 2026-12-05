CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  username TEXT UNIQUE,
  gender TEXT CHECK (gender IN ('laki-laki', 'perempuan')),
  role TEXT NOT NULL DEFAULT 'siswa' CHECK (role IN ('siswa', 'dosen')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS corrections (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  image_path TEXT NOT NULL,
  recognized_text TEXT,
  corrected_text TEXT,
  feedback TEXT,
  score INTEGER,
  total_words INTEGER,
  correct_words INTEGER,
  mistakes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reminders (
  id SERIAL PRIMARY KEY,
  arabic TEXT NOT NULL,
  latin TEXT NOT NULL,
  translation TEXT NOT NULL,
  source TEXT
);

CREATE TABLE IF NOT EXISTS videos (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  file_path TEXT,
  link_url TEXT,
  mime TEXT,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
