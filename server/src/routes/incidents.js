const router = require('express').Router();
const c = require('../controllers/incidentController');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { incidentSchema, incidentQuerySchema, statusChangeSchema } = require('../validators/schemas');

router.use(auth);
router.get('/', validate(incidentQuerySchema, 'query'), asyncHandler(c.list));
router.post('/', validate(incidentSchema), asyncHandler(c.create));
router.get('/:id', asyncHandler(c.getOne));
router.patch('/:id/status', validate(statusChangeSchema), asyncHandler(c.changeStatus));

module.exports = router;
