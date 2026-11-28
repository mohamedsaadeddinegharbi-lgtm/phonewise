// CONTROLLER : valide les données, appelle le Model, renvoie la réponse.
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

async function register(req, res) {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: 'Nom d’utilisateur et mot de passe obligatoires' });
  }
  if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) {
    return res.status(400).json({ message: 'Nom d’utilisateur : 3 à 30 caractères (lettres, chiffres, _ . -)' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
  }
  if (await User.findByUsername(username)) {
    return res.status(409).json({ message: 'Ce nom d’utilisateur est déjà pris' });
  }
  // Hachage avec un "sel" (10 tours) : même deux mots de passe identiques donnent deux hachages différents
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, passwordHash });
  return res.status(201).json({ token: signToken(user), user: publicUser(user) });
}

async function login(req, res) {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: 'Nom d’utilisateur et mot de passe obligatoires' });
  }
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

module.exports = { register, login, me };
