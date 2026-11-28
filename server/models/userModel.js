// MODEL : accès à la table "users". Le mot de passe n'est jamais stocké en clair (password_hash).
const db = require('../config/db');

async function findByUsername(username) {
  const [rows] = await db.query(
    'SELECT id, username, password_hash, role FROM users WHERE username = ?',
    [username],
  );
  return rows[0] || null;
}

async function create({ username, passwordHash, role = 'user' }) {
  const [result] = await db.query(
    'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
    [username, passwordHash, role],
  );
  return { id: result.insertId, username, role };
}

module.exports = { findByUsername, create };
