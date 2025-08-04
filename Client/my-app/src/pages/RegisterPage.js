import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../api/authService';
import '../styles/AuthPage.css';

const RegisterPage = () => {
  const [step, setStep] = useState(1); // 1: Form đăng ký, 2: Form OTP
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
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
    setError('');
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    setLoading(true);
    try {
      await authService.requestOTP(email, username);
      setStep(2); // Chuyển sang bước nhập OTP
      setCountdown(60); // Bắt đầu đếm ngược
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể gửi OTP. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await authService.register(username, email, password, fullName, otp);
      setSuccess('Đăng ký thành công! Bạn sẽ được chuyển đến trang đăng nhập sau 3 giây.');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepOne = () => (
    <form onSubmit={handleRequestOTP}>
      <div className="mb-3">
        <label className="form-label text-start w-100">Họ và tên</label>
        <input type="text" className="form-control form-control-lg" placeholder="Nhập họ và tên của bạn" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
      </div>
      <div className="mb-3">
        <label className="form-label text-start w-100">Tên đăng nhập</label>
        <input type="text" className="form-control form-control-lg" placeholder="Chọn một tên đăng nhập" value={username} onChange={(e) => setUsername(e.target.value)} required />
      </div>
      <div className="mb-3">
        <label className="form-label text-start w-100">Email</label>
        <input type="email" className="form-control form-control-lg" placeholder="Nhập địa chỉ email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="mb-3">
        <label className="form-label text-start w-100">Mật khẩu</label>
        <div className="password-input-wrapper">
          <input type={showPassword ? 'text' : 'password'} className="form-control form-control-lg" placeholder="Tạo mật khẩu" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} password-toggle-icon`} onClick={() => setShowPassword(!showPassword)}></i>
        </div>
      </div>
      <div className="mb-4">
        <label className="form-label text-start w-100">Xác nhận mật khẩu</label>
        <input type="password" className="form-control form-control-lg" placeholder="Nhập lại mật khẩu" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
      </div>
      <div className="d-grid">
        <button type="submit" className="btn btn-primary btn-lg fw-bold" disabled={loading}>
          {loading ? 'Đang xử lý...' : 'Nhận mã OTP'}
        </button>
      </div>
    </form>
  );

  const renderStepTwo = () => (
    <form onSubmit={handleVerifyAndRegister}>
      <p className="text-center text-muted">Một mã OTP đã được gửi đến <strong>{email}</strong>. Vui lòng kiểm tra và nhập vào bên dưới.</p>
      <div className="mb-3">
        <label className="form-label text-start w-100">Mã OTP</label>
        <input
          type="text"
          className="form-control form-control-lg text-center otp-input"
          placeholder="Nhập 6 chữ số"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          required
          maxLength="6"
        />
      </div>
      <div className="d-grid">
        <button type="submit" className="btn btn-primary btn-lg fw-bold" disabled={loading || !!success}>
          {loading ? 'Đang xác thực...' : 'Xác nhận & Đăng ký'}
        </button>
      </div>
      <div className="text-center mt-3">
        {countdown > 0 ? (
          <p className="text-muted">Gửi lại mã sau: {countdown}s</p>
        ) : (
          <button type="button" className="btn btn-link auth-link p-0" onClick={(e) => handleRequestOTP(e)} disabled={loading}>
            {loading ? 'Đang gửi...' : 'Gửi lại mã OTP'}
          </button>
        )}
      </div>
    </form>
  );

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header text-center mb-4">
          <i className={`bi ${step === 1 ? 'bi-person-plus-fill' : 'bi-shield-check'} auth-icon`}></i>
          <h3 className="mt-2">{step === 1 ? 'Tạo Tài Khoản Mới' : 'Xác Thực OTP'}</h3>
          <p className="text-muted">{step === 1 ? 'Bắt đầu hành trình của bạn với chúng tôi' : 'Bảo mật tài khoản của bạn'}</p>
        </div>
        <div className="card-body">
          {error && <div className="alert alert-danger py-2 small">{error}</div>}
          {success && <div className="alert alert-success py-2 small">{success}</div>}
          {step === 1 ? renderStepOne() : renderStepTwo()}
          <div className="text-center mt-4">
            <p className="text-muted">
              {step === 1 ? 'Đã có tài khoản? ' : 'Quay lại? '}
              <Link to="/login" className="fw-bold auth-link">
                {step === 1 ? 'Đăng nhập tại đây' : 'Đăng nhập'}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;