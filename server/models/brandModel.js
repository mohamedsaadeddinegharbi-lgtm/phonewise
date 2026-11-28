const db = require('../config/db');

async function findAll() {
  const [rows] = await db.query('SELECT id, name FROM brands ORDER BY name');
  return rows;
}

module.exports = { findAll };
