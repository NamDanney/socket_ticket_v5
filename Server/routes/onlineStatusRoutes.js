const express = require('express');
const router = express.Router();
const onlineStatusController = require('../controllers/onlineStatusController');
const authMiddleware = require('../middleware/authMiddleware');

// Tất cả routes đều cần authentication
router.use(authMiddleware);

// GET /api/online-status/user/:userId - Lấy trạng thái online của một user
router.get('/user/:userId', onlineStatusController.getUserStatus);

// POST /api/online-status/users - Lấy trạng thái online của nhiều users
router.post('/users', onlineStatusController.getMultipleUsersStatus);

// GET /api/online-status/all - Lấy tất cả users đang online
router.get('/all', onlineStatusController.getAllOnlineUsers);

// PUT /api/online-status/online - Cập nhật trạng thái online
router.put('/online', onlineStatusController.updateOnlineStatus);

// PUT /api/online-status/offline - Đặt trạng thái offline
router.put('/offline', onlineStatusController.setOfflineStatus);

// POST /api/online-status/cleanup - Cleanup users không hoạt động (admin only)
router.post('/cleanup', (req, res, next) => {
  if (req.user.role !== 'Admin') {
    return res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện cleanup' });
  }
  next();
}, onlineStatusController.cleanupInactiveUsers);

module.exports = router;