const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Chỉ Admin/Manager mới được quản lý khách hàng
router.get('/', authMiddleware, checkRole(['Admin', 'Manager']), customerController.getAllCustomers);
router.get('/:id', authMiddleware, checkRole(['Admin', 'Manager']), customerController.getCustomerById);
router.post('/', authMiddleware, checkRole(['Admin', 'Manager']), customerController.createCustomer);
router.put('/:id', authMiddleware, checkRole(['Admin', 'Manager']), customerController.updateCustomer);
router.delete('/:id', authMiddleware, checkRole(['Admin', 'Manager']), customerController.deleteCustomer);

module.exports = router;