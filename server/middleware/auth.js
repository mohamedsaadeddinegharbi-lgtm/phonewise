// Middlewares de sécurité.
// auth    : vérifie le jeton JWT envoyé dans l'en-tête "Authorization: Bearer <token>"
// isAdmin : à placer après auth, refuse l'accès si l'utilisateur n'est pas admin
const jwt = require('jsonwebtoken');

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentification requise' });
  }
  try {
    // verify() contrôle la signature et la date d'expiration
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: 'Jeton invalide ou expiré' });
  }
}

function isAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Accès réservé à l’administrateur' });
  }
  return next();
}

module.exports = { auth, isAdmin };
