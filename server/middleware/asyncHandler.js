// Express 4 n'attrape pas les erreurs des fonctions async : on les transmet à next()
// pour qu'elles arrivent dans errorHandler au lieu de faire planter le serveur.
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
