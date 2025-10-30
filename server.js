import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { open } from 'sqlite';
import sqlite3 from 'sqlite3';

const DB_DIR_NAME = path.dirname(fileURLToPath(import.meta.url));
const DB_DIR_PATH = path.join(DB_DIR_NAME, 'data');
const DB_FILE = path.join(DB_DIR_PATH, 'users.db');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(DB_DIR_NAME, 'public')));

let db;
(async () => {
  try {
    db = await open({
      filename: DB_FILE,
      driver: sqlite3.Database
    });
  } catch (err) {
    console.error('Error initializing database: - Internal', err);
  }
})();

app.get(['/', '/sign-up'], (req, res) => {
  res.sendFile(path.join(DB_DIR_NAME, 'views', 'index.html'));
});

app.post('/sign-up', async (req, res) => {
  const { username, password, email } = req.body ?? {};

  console.log('Received sign-up form:',  { username, password, email });

  if (!username || !password || !email) {
    return res.status(400).json({ success: false, title: 'Missing field', message: 'All fields are required' });
  }

  const normalizedUsername = String(username).trim().toLowerCase();

  try {
    const existingUser = await db.get('SELECT id FROM users WHERE username = ?', normalizedUsername);
    if (existingUser) {
      return res.status(409).json({ success: false, title: 'Duplicate user', message: 'Username already exists!' });
    }
    return res.status(201).json({ success: true, title: 'Success', message: 'Account created successfully!' });
  } catch (err) {
    console.error('Error in /api/sign-up: - Internal', err);
    return res.status(500).json({ success: false, title:'Error - 500', message: 'Internal server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
