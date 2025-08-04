const express = require('express');
const router = express.Router();
const slaPolicyController = require('../controllers/slaPolicyController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

router.get('/', authMiddleware, checkRole(['Admin', 'Manager']), slaPolicyController.getAllPolicies);
router.post('/', authMiddleware, checkRole(['Admin', 'Manager']), slaPolicyController.createPolicy);
router.put('/:id', authMiddleware, checkRole(['Admin', 'Manager']), slaPolicyController.updatePolicy);
router.delete('/:id', authMiddleware, checkRole(['Admin', 'Manager']), slaPolicyController.deletePolicy);

module.exports = router;