const express = require('express');
const router = express.Router();
const faqController = require('../controllers/faqController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Route cho người dùng xem FAQ
router.get('/', faqController.getActiveFaqs);

// Routes cho Admin quản lý FAQ
router.get('/all', authMiddleware, checkRole(['Admin', 'Manager']), faqController.getAllFaqs);
router.post('/', authMiddleware, checkRole(['Admin', 'Manager']), faqController.createFaq);
router.put('/:id', authMiddleware, checkRole(['Admin', 'Manager']), faqController.updateFaq);
router.delete('/:id', authMiddleware, checkRole(['Admin', 'Manager']), faqController.deleteFaq);

module.exports = router;