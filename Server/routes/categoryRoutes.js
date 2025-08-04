const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Quản lý danh mục: chỉ Admin, Manager
router.get('/', authMiddleware, checkRole(['Admin', 'Manager']), categoryController.getAllCategories);
router.post('/', authMiddleware, checkRole(['Admin', 'Manager']), categoryController.createCategory);
router.put('/:id', authMiddleware, checkRole(['Admin', 'Manager']), categoryController.updateCategory);
router.delete('/:id', authMiddleware, checkRole(['Admin', 'Manager']), categoryController.deleteCategory);

// Thống kê số lượng ticket theo danh mục
router.get('/stats/ticket-count', authMiddleware, checkRole(['Admin', 'Manager']), categoryController.countTicketsByCategory);

module.exports = router;