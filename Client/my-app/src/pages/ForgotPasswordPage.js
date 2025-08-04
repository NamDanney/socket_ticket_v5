import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../api/authService';
import '../styles/AuthPage.css';

const ForgotPasswordPage = () => {
  const [step, setStep] = useState(1); // 1: email, 2: otp, 3: new password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await authService.requestPasswordResetOTP(email);
      setMessage(res.data.message);
      setStep(2);
      setCountdown(60);
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await authService.verifyPasswordResetOTP(email, otp);
      setStep(3);
      setMessage(''); // Xóa thông báo cũ
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu mới không khớp.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await authService.resetPasswordWithOTP(email, otp, newPassword);
      setMessage('Mật khẩu đã được thay đổi thành công! Đang chuyển đến trang đăng nhập...');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra.');
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    switch (step) {
      case 1: // Form nhập Email
        return (
          <form onSubmit={handleRequestOTP}>
            <p className="text-muted text-center">Nhập email đã đăng ký để nhận mã OTP.</p>
            <div className="mb-4">
              <label className="form-label text-start w-100">Địa chỉ Email</label>
              <input type="email" className="form-control form-control-lg" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="d-grid">
              <button type="submit" className="btn btn-primary btn-lg fw-bold" disabled={loading}>{loading ? 'Đang gửi...' : 'Gửi mã OTP'}</button>
            </div>
          </form>
        );
      case 2: // Form nhập OTP
        return (
          <form onSubmit={handleVerifyOTP}>
            <p className="text-muted text-center">Một mã OTP đã được gửi đến <strong>{email}</strong>. Vui lòng kiểm tra.</p>
            <div className="mb-3">
              <label className="form-label text-start w-100">Mã OTP</label>
              <input type="text" className="form-control form-control-lg text-center otp-input" value={otp} onChange={(e) => setOtp(e.target.value)} required maxLength="6" />
            </div>
            <div className="d-grid">
              <button type="submit" className="btn btn-primary btn-lg fw-bold" disabled={loading}>{loading ? 'Đang xác thực...' : 'Xác thực'}</button>
            </div>
            <div className="text-center mt-3">
              {countdown > 0 ? <p className="text-muted">Gửi lại mã sau: {countdown}s</p> : <button type="button" className="btn btn-link auth-link p-0" onClick={handleRequestOTP} disabled={loading}>Gửi lại mã</button>}
            </div>
          </form>
        );
      case 3: // Form đặt mật khẩu mới
        return (
          <form onSubmit={handleResetPassword}>
            <p className="text-muted text-center">Xác thực thành công. Vui lòng đặt mật khẩu mới.</p>
            <div className="mb-3">
              <label className="form-label text-start w-100">Mật khẩu mới</label>
              <input type="password" className="form-control form-control-lg" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            </div>
            <div className="mb-4">
              <label className="form-label text-start w-100">Xác nhận mật khẩu mới</label>
              <input type="password" className="form-control form-control-lg" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
            </div>
            <div className="d-grid">
              <button type="submit" className="btn btn-primary btn-lg fw-bold" disabled={loading}>{loading ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}</button>
            </div>
          </form>
        );
      default:
        return null;
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header text-center mb-4">
          <i className="bi bi-envelope-fill auth-icon"></i>
          <h3 className="mt-2">Khôi Phục Mật Khẩu</h3>
        </div>
        <div className="card-body">
          {message && <div className="alert alert-success py-2 small">{message}</div>}
          {error && <div className="alert alert-danger py-2 small">{error}</div>}
          {renderContent()}
          <div className="text-center mt-4">
            <Link to="/login" className="fw-bold auth-link">Quay lại Đăng nhập</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;