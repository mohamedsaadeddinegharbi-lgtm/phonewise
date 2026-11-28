const Brand = require('../models/brandModel');

async function list(req, res) {
  res.json(await Brand.findAll());
}

module.exports = { list };
