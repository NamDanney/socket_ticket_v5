const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');
const { upload } = require('../middleware/uploadMiddleware'); // Import multer middleware

// Chỉ Admin mới được thêm, sửa, xóa user
router.get('/', authMiddleware, checkRole(['Admin', 'Manager']), userController.getAllUsersWithRoles);
router.post('/assign-role', authMiddleware, checkRole(['Admin']), userController.assignRole);
router.get('/roles', authMiddleware, checkRole(['Admin', 'Manager']), userController.getAllRoles);
router.post('/', authMiddleware, checkRole(['Admin','Manager']), userController.createUser);
router.put('/:id', authMiddleware, checkRole(['Admin']), userController.updateUser);
router.patch('/:id/active', authMiddleware, checkRole(['Admin']), userController.updateUserActiveStatus);
router.delete('/:id', authMiddleware, checkRole(['Admin']), userController.deleteUser);

// API lấy thông tin user hiện tại (ai cũng gọi được)
router.get('/me', authMiddleware, userController.getCurrentUser);

// API cho trang Profile của user
router.put('/me/profile', authMiddleware, userController.updateMyProfile);
router.put('/me/password', authMiddleware, userController.changeMyPassword);
router.post('/me/avatar', authMiddleware, upload.single('avatar'), userController.uploadAvatar);

module.exports = router;