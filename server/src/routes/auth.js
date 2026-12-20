const router = require('express').Router();
const c = require('../controllers/authController');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { registerSchema, loginSchema } = require('../validators/schemas');

router.post('/register', validate(registerSchema), asyncHandler(c.register));
router.post('/login', validate(loginSchema), asyncHandler(c.login));
router.get('/me', auth, asyncHandler(c.me));

module.exports = router;
