// MODEL : seul fichier qui parle à la table "favorites" (favoris d'un utilisateur).
const db = require('../config/db');
const { SELECT_PHONE } = require('./phoneModel');

// Téléphones favoris d'un utilisateur, du plus récent au plus ancien
async function findByUser(userId) {
  const [rows] = await db.query(
    `${SELECT_PHONE} JOIN favorites f ON f.phone_id = p.id WHERE f.user_id = ? ORDER BY f.created_at DESC, f.phone_id DESC`,
    [userId],
  );
  return rows;
}

// Ajouter deux fois le même favori ne provoque pas d'erreur : ON DUPLICATE KEY UPDATE ne fait rien
// si la paire (user_id, phone_id) existe déjà. On n'utilise pas INSERT IGNORE, qui masquerait aussi
// l'erreur de clé étrangère d'un téléphone inexistant (fk_fav_phone → 404 dans errorHandler).
async function add(userId, phoneId) {
  await db.query(
    'INSERT INTO favorites (user_id, phone_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE phone_id = phone_id',
    [userId, phoneId],
  );
}

async function remove(userId, phoneId) {
  await db.query('DELETE FROM favorites WHERE user_id = ? AND phone_id = ?', [userId, phoneId]);
}

module.exports = { findByUser, add, remove };
