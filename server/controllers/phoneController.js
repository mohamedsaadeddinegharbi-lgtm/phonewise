// CONTROLLER : reçoit les données validées, appelle le Model, renvoie la réponse.
const Phone = require('../models/phoneModel');

const OS = { type: 'enum', values: ['Android', 'iOS'], label: 'Système' };
// Bornes maximales = capacité des colonnes MySQL (TINYINT UNSIGNED 255, SMALLINT UNSIGNED 65535, DECIMAL...)
const positiveInt = (label, max) => ({ type: 'int', min: 0, max, label });
const positiveNumber = (label, max) => ({ type: 'number', min: 0, max, label });

// Champs d'un téléphone (mêmes noms que les colonnes de la table phones)
const PHONE_FIELDS = {
  brand_id: { type: 'int', min: 1, label: 'Marque' },
  model: { type: 'string', minLength: 1, maxLength: 100, label: 'Modèle' },
  os: OS,
  price_tnd: positiveNumber('Prix', 99999999.99),
  release_year: { type: 'int', min: 2000, max: 2100, label: 'Année de sortie' },
  ram_gb: positiveInt('RAM', 255),
  storage_gb: positiveInt('Stockage', 65535),
  battery_mah: positiveInt('Batterie', 65535),
  main_camera_mp: positiveInt('Appareil photo', 65535),
  screen_inches: positiveNumber('Écran', 99.9),
  screen_resolution: { type: 'enum', values: ['HD', 'FHD', 'QHD'], label: 'Définition de l’écran' },
  refresh_rate_hz: positiveInt('Taux de rafraîchissement', 65535),
  has_5g: { type: 'boolean', label: '5G' },
  image_url: { type: 'string', maxLength: 255, label: 'Image' },
  // Lien vers la page du constructeur : https uniquement (pas de « javascript: » dans un lien cliquable)
  official_url: {
    type: 'string', maxLength: 255, label: 'Site officiel', pattern: /^https:\/\/\S+$/, patternMessage: 'Le site officiel doit être une adresse https://',
  },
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
    maxPrice: positiveNumber('Budget maximum', 99999999.99),
    q: { type: 'string', maxLength: 100, label: 'Recherche' },
    ids: { type: 'intList', max: 3, label: 'Téléphones à comparer' },
  },
  // Filtre écran : seuls ces deux paramètres sont acceptés (les autres sont ignorés)
  displayQuery: {
    minResolution: { type: 'enum', values: ['HD', 'FHD', 'QHD'], label: 'Définition minimale' },
    minHz: { type: 'int', min: 1, max: 65535, label: 'Fréquence minimale (Hz)' },
  },
};

async function list(req, res) {
  res.json(await Phone.findAll(req.valid.query));
}

// GET /api/phones/display?minResolution=FHD&minHz=120
async function listByDisplay(req, res) {
  res.json(await Phone.findByDisplay(req.valid.query));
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

module.exports = { list, listByDisplay, getOne, create, update, remove, phoneSchemas };
