import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import '../styles/AuthPage.css'; // Sử dụng file CSS được thiết kế lại

const LoginPage = () => {
  const { login } = useContext(AuthContext);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // <-- Thêm dòng này
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const userData = await login(identifier, password);
      // SỬA LOGIC CHUYỂN HƯỚNG
      console.log('Frontend - user role:', userData.user.role);
      if (userData.user.role === 'Admin' || userData.user.role === 'Manager') {
        navigate('/admin/dashboard'); // Admin vào trang dashboard quản trị
      } else {
        navigate('/'); // Các vai trò khác vào trang dashboard chính
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header text-center mb-4">
          <i className="bi bi-shield-lock-fill auth-icon"></i>
          <h3 className="mt-2">Đăng Nhập Hệ Thống Ticket</h3>
          <p className="text-muted">Chào mừng bạn quay trở lại</p>
        </div>

        <div className="card-body">
          <form onSubmit={handleLogin}>
            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <div className="mb-3">
              <label className="form-label text-start w-100">Tên đăng nhập hoặc Email</label>
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="ví dụ: admin hoặc admin@example.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label text-start w-100">Mật khẩu</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control form-control-lg"
                  placeholder="Nhập mật khẩu của bạn"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <i
                  className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} password-toggle-icon`}
                  onClick={() => setShowPassword(!showPassword)}
                ></i>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="form-check">
                <input className="form-check-input" type="checkbox" value="" id="rememberPasswordCheck" />
                <label className="form-check-label" htmlFor="rememberPasswordCheck">
                  Ghi nhớ tôi
                </label>
              </div>
              <Link to="/forgot-password" className="small auth-link">Quên mật khẩu?</Link>
            </div>

            <div className="d-grid">
              <button type="submit" className="btn btn-primary btn-lg fw-bold" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Đang xử lý...
                  </>
                ) : (
                  'Đăng nhập'
                )}
              </button>
            </div>

            <div className="text-center mt-4">
              <p className="text-muted">Chưa có tài khoản? <Link to="/register" className="fw-bold auth-link">Tạo tài khoản mới</Link></p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;