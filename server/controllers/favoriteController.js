// CONTROLLER : favoris de l'utilisateur connecté (son identifiant vient du jeton JWT, jamais du client).
const Favorite = require('../models/favoriteModel');

const favoriteSchemas = {
  phoneParam: { phoneId: { type: 'int', required: true, min: 1, label: 'Téléphone' } },
};

async function list(req, res) {
  res.json(await Favorite.findByUser(req.user.id));
}

// Un téléphone inexistant provoque une erreur de clé étrangère (fk_fav_phone) → 404 dans errorHandler
async function add(req, res) {
  const { phoneId } = req.valid.params;
  await Favorite.add(req.user.id, phoneId);
  res.status(201).json({ phone_id: phoneId });
}

async function remove(req, res) {
  await Favorite.remove(req.user.id, req.valid.params.phoneId);
  res.status(204).end();
}

module.exports = { list, add, remove, favoriteSchemas };
