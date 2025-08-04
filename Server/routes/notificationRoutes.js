const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/authMiddleware');

// @route   GET api/notifications
// @desc    Lấy tất cả thông báo chưa đọc của người dùng
// @access  Private
router.get('/', authMiddleware, notificationController.getUnreadNotifications);

// @route   GET api/notifications/recent
// @desc    Lấy các thông báo gần đây nhất
// @access  Private
router.get('/recent', authMiddleware, notificationController.getRecentNotifications);

// @route   POST api/notifications/mark-as-read
// @desc    Đánh dấu tất cả thông báo là đã đọc
// @access  Private
router.post('/mark-as-read', authMiddleware, notificationController.markAllAsRead);

// @route   DELETE api/notifications/:id
// @desc    Xóa một thông báo
// @access  Private
router.delete('/:id', authMiddleware, notificationController.deleteNotification);
router.delete('/', authMiddleware, notificationController.deleteAllNotifications);

module.exports = router;