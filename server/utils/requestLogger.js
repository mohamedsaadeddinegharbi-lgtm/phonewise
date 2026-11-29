// Journal des requêtes HTTP : une ligne par appel (méthode, URL, code de statut, durée).
// Désactivé pendant les tests pour garder une sortie Jest lisible.
function requestLogger(req, res, next) {
  if (process.env.NODE_ENV === 'test') return next();
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${ms.toFixed(1)} ms`);
  });
  next();
}

module.exports = requestLogger;
