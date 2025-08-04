const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

// Chỉ Admin và Manager mới xem báo cáo
router.get('/ticket-status', authMiddleware, checkRole(['Admin', 'Manager']), reportController.getTicketStatusReport);
router.get('/ticket-trend', authMiddleware, checkRole(['Admin', 'Manager']), reportController.getTicketTrend);
router.get('/recent-activities', authMiddleware, checkRole(['Admin', 'Manager']), reportController.getRecentActivities);

module.exports = router;