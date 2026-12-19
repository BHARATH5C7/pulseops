const router = require('express').Router();
const c = require('../controllers/serviceController');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { serviceSchema } = require('../validators/schemas');

router.use(auth);
router.get('/', asyncHandler(c.list));
router.post('/', validate(serviceSchema), asyncHandler(c.create));
router.put('/:id', validate(serviceSchema), asyncHandler(c.update));
router.delete('/:id', asyncHandler(c.remove));

module.exports = router;
