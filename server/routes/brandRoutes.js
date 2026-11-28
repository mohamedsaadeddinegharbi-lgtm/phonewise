const router = require('express').Router();
const a = require('../middleware/asyncHandler');
const ctrl = require('../controllers/brandController');

router.get('/', a(ctrl.list));

module.exports = router;
