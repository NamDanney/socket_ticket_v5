const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// @route   POST api/auth/request-otp
// @desc    Gửi OTP cho người dùng
// @access  Public
router.post('/request-otp', authController.requestOTP);

// @route   POST api/auth/register
// @desc    Đăng ký người dùng mới bằng OTP
// @access  Public
router.post('/register', authController.verifyAndRegister);

// @route   POST api/auth/login
// @desc    Đăng nhập người dùng
// @access  Public
router.post('/login', authController.login);

// QUY TRÌNH QUÊN MẬT KHẨU MỚI
// Bước 1: Yêu cầu gửi OTP để reset mật khẩu
router.post('/forgot-password/request-otp', authController.requestPasswordResetOTP);
// Bước 2: Xác thực mã OTP
router.post('/forgot-password/verify-otp', authController.verifyPasswordResetOTP);
// Bước 3: Đặt lại mật khẩu mới sau khi đã xác thực OTP
router.post('/forgot-password/reset', authController.resetPasswordWithOTP);

module.exports = router;