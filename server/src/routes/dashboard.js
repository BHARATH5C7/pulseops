const router = require('express').Router();
const c = require('../controllers/dashboardController');
const asyncHandler = require('../utils/asyncHandler');
const auth = require('../middleware/auth');

router.get('/summary', auth, asyncHandler(c.summary));

module.exports = router;
