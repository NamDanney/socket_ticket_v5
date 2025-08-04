const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

router.get('/', authMiddleware, checkRole(['Admin', 'Manager']), departmentController.getAllDepartments);
router.post('/', authMiddleware, checkRole(['Admin', 'Manager']), departmentController.createDepartment);
router.put('/:id', authMiddleware, checkRole(['Admin', 'Manager']), departmentController.updateDepartment);
router.delete('/:id', authMiddleware, checkRole(['Admin', 'Manager']), departmentController.deleteDepartment);

module.exports = router;