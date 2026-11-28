// Point de santé utilisé par le smoke test du pipeline :
// 200 si l'API répond ET la base de données est joignable, 503 sinon.
const db = require('../config/db');
const { version } = require('../package.json');

async function health(req, res) {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'UP', database: 'UP', version, uptime: Math.round(process.uptime()) });
  } catch (err) {
    res.status(503).json({ status: 'DOWN', database: 'DOWN', version, error: err.code || err.message });
  }
}

module.exports = { health };
