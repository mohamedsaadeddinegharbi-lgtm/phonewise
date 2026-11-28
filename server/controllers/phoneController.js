const Phone = require('../models/phoneModel');

const OS_VALUES = ['Android', 'iOS'];
const NUMBER_FIELDS = [
  'brand_id', 'price_tnd', 'release_year', 'ram_gb', 'storage_gb',
  'battery_mah', 'main_camera_mp', 'screen_inches', 'refresh_rate_hz',
];

// Vérifie et nettoie le corps de la requête. Renvoie { data } ou { error }.
function validatePhone(body, { partial = false } = {}) {
  const data = {};
  const required = ['brand_id', 'model', 'os', 'price_tnd'];
  if (!partial) {
    const missing = required.filter((f) => body[f] === undefined || body[f] === '');
    if (missing.length) return { error: `Champs obligatoires manquants : ${missing.join(', ')}` };
  }
  for (const f of NUMBER_FIELDS) {
    if (body[f] === undefined || body[f] === '' || body[f] === null) continue;
    const n = Number(body[f]);
    if (Number.isNaN(n) || n < 0) return { error: `Le champ ${f} doit être un nombre positif` };
    data[f] = n;
  }
  if (body.model !== undefined) {
    const model = String(body.model).trim();
    if (!model || model.length > 100) return { error: 'Le modèle doit contenir 1 à 100 caractères' };
    data.model = model;
  }
  if (body.os !== undefined) {
    if (!OS_VALUES.includes(body.os)) return { error: 'Le système doit être Android ou iOS' };
    data.os = body.os;
  }
  if (body.has_5g !== undefined) data.has_5g = body.has_5g === true || body.has_5g === 1 || body.has_5g === 'true';
  if (body.image_url !== undefined) data.image_url = body.image_url || null;
  return { data };
}

function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ message: 'Identifiant invalide' });
    return null;
  }
  return id;
}

async function list(req, res) {
  const { brand, os, maxPrice, q } = req.query;
  res.json(await Phone.findAll({ brand, os, maxPrice, q }));
}

async function getOne(req, res) {
  const id = parseId(req, res);
  if (!id) return undefined;
  const phone = await Phone.findById(id);
  if (!phone) return res.status(404).json({ message: 'Téléphone introuvable' });
  return res.json(phone);
}

async function create(req, res) {
  const { data, error } = validatePhone(req.body || {});
  if (error) return res.status(400).json({ message: error });
  return res.status(201).json(await Phone.create(data));
}

async function update(req, res) {
  const id = parseId(req, res);
  if (!id) return undefined;
  const { data, error } = validatePhone(req.body || {}, { partial: true });
  if (error) return res.status(400).json({ message: error });
  const phone = await Phone.update(id, data);
  if (!phone) return res.status(404).json({ message: 'Téléphone introuvable' });
  return res.json(phone);
}

async function remove(req, res) {
  const id = parseId(req, res);
  if (!id) return undefined;
  if (!(await Phone.remove(id))) return res.status(404).json({ message: 'Téléphone introuvable' });
  return res.status(204).end();
}

module.exports = { list, getOne, create, update, remove, validatePhone };
