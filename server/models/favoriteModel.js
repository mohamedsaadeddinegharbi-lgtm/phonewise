// MODEL : seul fichier qui parle à la table "favorites" (favoris d'un utilisateur).
const db = require('../config/db');
const { SELECT_PHONE } = require('./phoneModel');

// Téléphones favoris d'un utilisateur, du plus récent au plus ancien
async function findByUser(userId) {
  const [rows] = await db.query(
    `${SELECT_PHONE} JOIN favorites f ON f.phone_id = p.id WHERE f.user_id = ? ORDER BY f.created_at DESC`,
    [userId],
  );
  return rows;
}

// INSERT IGNORE : ajouter deux fois le même favori ne provoque pas d'erreur (clé primaire user_id + phone_id)
async function add(userId, phoneId) {
  await db.query('INSERT IGNORE INTO favorites (user_id, phone_id) VALUES (?, ?)', [userId, phoneId]);
}

async function remove(userId, phoneId) {
  await db.query('DELETE FROM favorites WHERE user_id = ? AND phone_id = ?', [userId, phoneId]);
}

module.exports = { findByUser, add, remove };
