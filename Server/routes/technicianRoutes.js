const express = require('express');
const router = express.Router();
const technicianController = require('../controllers/technicianController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

router.get('/', authMiddleware, checkRole(['Admin', 'Manager']), technicianController.getAllTechnicians);
router.post('/', authMiddleware, checkRole(['Admin', 'Manager']), technicianController.createTechnician);
router.put('/:id', authMiddleware, checkRole(['Admin', 'Manager']), technicianController.updateTechnician);
router.delete('/:id', authMiddleware, checkRole(['Admin']), technicianController.deleteTechnician);

module.exports = router;