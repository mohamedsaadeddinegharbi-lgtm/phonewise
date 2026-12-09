// MODEL : seul fichier qui parle à la table "phones".
// Les "?" sont remplacés par les valeurs du tableau : protection contre l'injection SQL.
const db = require('../config/db');

const SELECT_PHONE = `
  SELECT p.id, p.brand_id, b.name AS brand, p.model, p.os, p.price_tnd, p.release_year,
         p.ram_gb, p.storage_gb, p.battery_mah, p.main_camera_mp, p.screen_inches, p.screen_resolution,
         p.refresh_rate_hz, p.has_5g, p.image_url, p.official_url
  FROM phones p
  JOIN brands b ON b.id = p.brand_id`;

// Colonnes modifiables (liste blanche : on n'écrit jamais une colonne venue du client sans contrôle)
const FIELDS = [
  'brand_id', 'model', 'os', 'price_tnd', 'release_year', 'ram_gb', 'storage_gb',
  'battery_mah', 'main_camera_mp', 'screen_inches', 'screen_resolution', 'refresh_rate_hz', 'has_5g', 'image_url', 'official_url',
];

async function findAll({ brand, os, maxPrice, q, ids } = {}) {
  const where = [];
  const params = [];
  if (brand) { where.push('b.name = ?'); params.push(brand); }
  if (os) { where.push('p.os = ?'); params.push(os); }
  if (maxPrice) { where.push('p.price_tnd <= ?'); params.push(Number(maxPrice)); }
  if (q) { where.push('(p.model LIKE ? OR b.name LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }
  // Liste d'identifiants (comparateur) : mysql2 remplace « IN (?) » par « IN (3, 7, 12) »
  if (ids && ids.length) { where.push('p.id IN (?)'); params.push(ids); }
  const sql = `${SELECT_PHONE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY p.price_tnd`;
  const [rows] = await db.query(sql, params);
  return rows;
}

// Filtre écran uniquement : définition minimale (HD < FHD < QHD) et fréquence minimale (Hz).
// FIELD() donne le rang d'une valeur dans la liste : HD = 1, FHD = 2, QHD = 3 (0 si la définition est inconnue).
async function findByDisplay({ minResolution, minHz } = {}) {
  const where = [];
  const params = [];
  if (minResolution) {
    where.push("FIELD(p.screen_resolution, 'HD', 'FHD', 'QHD') >= FIELD(?, 'HD', 'FHD', 'QHD')");
    params.push(minResolution);
  }
  if (minHz) {
    where.push('p.refresh_rate_hz >= ?');
    params.push(minHz);
  }
  const sql = `${SELECT_PHONE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY p.refresh_rate_hz DESC, p.price_tnd`;
  const [rows] = await db.query(sql, params);
  return rows;
}

async function findById(id) {
  const [rows] = await db.query(`${SELECT_PHONE} WHERE p.id = ?`, [id]);
  return rows[0] || null;
}

async function create(phone) {
  const cols = FIELDS.filter((f) => phone[f] !== undefined);
  const [result] = await db.query(
    `INSERT INTO phones (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
    cols.map((c) => phone[c]),
  );
  return findById(result.insertId);
}

async function update(id, phone) {
  const cols = FIELDS.filter((f) => phone[f] !== undefined);
  if (cols.length === 0) return findById(id);
  const [result] = await db.query(
    `UPDATE phones SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
    [...cols.map((c) => phone[c]), id],
  );
  return result.affectedRows ? findById(id) : null;
}

async function remove(id) {
  const [result] = await db.query('DELETE FROM phones WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { findAll, findByDisplay, findById, create, update, remove, FIELDS, SELECT_PHONE };
