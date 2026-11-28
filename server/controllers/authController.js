// CONTROLLER : reçoit les données validées, appelle le Model, renvoie la réponse.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

function signToken(user) {
  // Le jeton contient l'identité et le rôle ; il est signé avec JWT_SECRET (impossible à falsifier sans le secret)
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '2h' },
  );
}

function publicUser(user) {
  return { id: user.id, username: user.username, role: user.role };
}

// Règles de validation (appliquées par le middleware validate dans routes/authRoutes.js)
const USERNAME_RULE = {
  type: 'string',
  required: true,
  label: 'Nom d’utilisateur',
  pattern: /^[a-zA-Z0-9_.-]{3,30}$/,
  patternMessage: 'Nom d’utilisateur : 3 à 30 caractères (lettres, chiffres, _ . -)',
};
const authSchemas = {
  register: {
    username: USERNAME_RULE,
    // Le mot de passe n'est jamais modifié (pas de trim) : il est haché tel quel
    password: { type: 'string', required: true, trim: false, minLength: 6, label: 'Mot de passe' },
  },
  login: {
    username: { type: 'string', required: true, label: 'Nom d’utilisateur' },
    password: { type: 'string', required: true, trim: false, label: 'Mot de passe' },
  },
};

async function register(req, res) {
  const { username, password } = req.valid.body;
  if (await User.findByUsername(username)) {
    return res.status(409).json({ message: 'Ce nom d’utilisateur est déjà pris' });
  }
  // Hachage avec un "sel" (10 tours) : même deux mots de passe identiques donnent deux hachages différents
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, passwordHash });
  return res.status(201).json({ token: signToken(user), user: publicUser(user) });
}

async function login(req, res) {
  const { username, password } = req.valid.body;
  const user = await User.findByUsername(username);
  // Même message dans les deux cas : on ne révèle pas si le compte existe
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ message: 'Identifiants incorrects' });
  }
  return res.json({ token: signToken(user), user: publicUser(user) });
}

function me(req, res) {
  return res.json({ user: req.user });
}

module.exports = { register, login, me, authSchemas };
