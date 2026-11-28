// CONTROLLER : reçoit les données validées, appelle le Model, renvoie la réponse.
const Phone = require('../models/phoneModel');

const OS = { type: 'enum', values: ['Android', 'iOS'], label: 'Système' };
const positiveInt = (label) => ({ type: 'int', min: 0, label });
const positiveNumber = (label) => ({ type: 'number', min: 0, label });

// Champs d'un téléphone (mêmes noms que les colonnes de la table phones)
const PHONE_FIELDS = {
  brand_id: { type: 'int', min: 1, label: 'Marque' },
  model: { type: 'string', minLength: 1, maxLength: 100, label: 'Modèle' },
  os: OS,
  price_tnd: positiveNumber('Prix'),
  release_year: { type: 'int', min: 2000, max: 2100, label: 'Année de sortie' },
  ram_gb: positiveInt('RAM'),
  storage_gb: positiveInt('Stockage'),
  battery_mah: positiveInt('Batterie'),
  main_camera_mp: positiveInt('Appareil photo'),
  screen_inches: positiveNumber('Écran'),
  refresh_rate_hz: positiveInt('Taux de rafraîchissement'),
  has_5g: { type: 'boolean', label: '5G' },
  image_url: { type: 'string', maxLength: 255, label: 'Image' },
};
const REQUIRED = ['brand_id', 'model', 'os', 'price_tnd'];

// Règles de validation (utilisées par routes/phoneRoutes.js)
const phoneSchemas = {
  idParam: { id: { type: 'int', required: true, min: 1, label: 'Identifiant' } },
  create: Object.fromEntries(Object.entries(PHONE_FIELDS)
    .map(([k, rule]) => [k, REQUIRED.includes(k) ? { ...rule, required: true } : rule])),
  update: PHONE_FIELDS,
  listQuery: {
    brand: { type: 'string', maxLength: 50, label: 'Marque' },
    os: OS,
    maxPrice: positiveNumber('Budget maximum'),
    q: { type: 'string', maxLength: 100, label: 'Recherche' },
    ids: { type: 'intList', max: 3, label: 'Téléphones à comparer' },
  },
};

async function list(req, res) {
  res.json(await Phone.findAll(req.valid.query));
}

async function getOne(req, res) {
  const phone = await Phone.findById(req.valid.params.id);
  if (!phone) return res.status(404).json({ message: 'Téléphone introuvable' });
  return res.json(phone);
}

async function create(req, res) {
  return res.status(201).json(await Phone.create(req.valid.body));
}

async function update(req, res) {
  const phone = await Phone.update(req.valid.params.id, req.valid.body);
  if (!phone) return res.status(404).json({ message: 'Téléphone introuvable' });
  return res.json(phone);
}

async function remove(req, res) {
  if (!(await Phone.remove(req.valid.params.id))) return res.status(404).json({ message: 'Téléphone introuvable' });
  return res.status(204).end();
}

module.exports = { list, getOne, create, update, remove, phoneSchemas };
