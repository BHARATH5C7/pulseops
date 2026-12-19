const router = require('express').Router();
const c = require('../controllers/deploymentController');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { deploymentSchema, deploymentQuerySchema } = require('../validators/schemas');

router.use(auth);
router.get('/', validate(deploymentQuerySchema, 'query'), asyncHandler(c.list));
router.post('/', validate(deploymentSchema), asyncHandler(c.create));

module.exports = router;
