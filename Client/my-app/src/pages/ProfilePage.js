import React, { useState, useContext, useRef } from 'react';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import '../styles/ProfilePage.css';

const API_URL = 'http://localhost:5001/api/users/me';

const ProfilePage = () => {
  const { user, token, updateUserContext } = useContext(AuthContext);
  
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [profileData, setProfileData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user && user.avatar_url ? `http://localhost:5001/${user.avatar_url}` : null);
  const fileInputRef = useRef(null);

  const [message, setMessage] = useState({ type: '', text: '' });

  const handleInfoChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(`${API_URL}/profile`, profileData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      updateUserContext(res.data.user);
      setMessage({ type: 'success', text: 'Cập nhật thông tin thành công!' });
      setIsEditingInfo(false);
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Lỗi khi cập nhật thông tin.' });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'danger', text: 'Mật khẩu mới không khớp.' });
      return;
    }
    try {
      const res = await axios.put(`${API_URL}/password`, passwordData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage({ type: 'success', text: res.data.message });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Lỗi khi đổi mật khẩu.' });
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;
    if (!window.confirm('Bạn có chắc chắn muốn thay đổi ảnh đại diện?')) return;

    const formData = new FormData();
    formData.append('avatar', avatarFile);

    try {
      const res = await axios.post(`${API_URL}/avatar`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });
      updateUserContext({ avatar_url: res.data.avatar_url });
      setMessage({ type: 'success', text: 'Cập nhật ảnh đại diện thành công!' });
      setAvatarFile(null);
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Lỗi khi tải lên ảnh đại diện.' });
    }
  };

  const getAvatarInitial = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  if (!user) return <div>Đang tải...</div>;

  return (
    <div className="profile-container">
      <div className="row justify-content-center">
        <div className="col-lg-10">
          {message.text && <div className={`alert alert-${message.type} alert-dismissible fade show`} role="alert">
            {message.text}
            <button type="button" className="btn-close" onClick={() => setMessage({type: '', text: ''})}></button>
          </div>}
          <div className="card profile-card">
            <div className="row g-0">
              <div className="col-md-4 profile-avatar-section">
                <div className="avatar-wrapper">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="avatar-img" onError={() => setAvatarPreview(null)} />
                  ) : (
                    <div className="avatar-initials">{getAvatarInitial(user.full_name)}</div>
                  )}
                  <input type="file" ref={fileInputRef} onChange={handleAvatarChange} accept="image/*" style={{ display: 'none' }} />
                  <div className="avatar-upload-overlay" onClick={() => fileInputRef.current.click()}>
                    <i className="bi bi-camera-fill"></i>
                  </div>
                </div>
                <h4 className="fw-bold">{user.full_name}</h4>
                <span className="badge bg-info text-dark">{user.role}</span>
                {avatarFile && (
                  <button className="btn btn-primary btn-sm mt-3" onClick={handleAvatarUpload}>Lưu ảnh đại diện</button>
                )}
              </div>
              <div className="col-md-8 profile-info-section">
                <nav>
                  <div className="nav nav-tabs" id="nav-tab" role="tablist">
                    <button className="nav-link active" id="nav-info-tab" data-bs-toggle="tab" data-bs-target="#nav-info" type="button">Thông tin cá nhân</button>
                    <button className="nav-link" id="nav-password-tab" data-bs-toggle="tab" data-bs-target="#nav-password" type="button">Đổi mật khẩu</button>
                  </div>
                </nav>
                <div className="tab-content pt-4" id="nav-tabContent">
                  <div className="tab-pane fade show active" id="nav-info">
                    <form onSubmit={handleInfoSubmit}>
                      <div className="mb-3">
                        <label htmlFor="fullName" className="form-label" style={{textAlign: 'left', display: 'block', width: '100%'}}>Họ và tên</label>
                        <input id="fullName" type="text" name="full_name" className="form-control" value={profileData.full_name} onChange={handleInfoChange} readOnly={!isEditingInfo} />
                      </div>
                      <div className="mb-3">
                        <label htmlFor="email" className="form-label" style={{textAlign: 'left', display: 'block', width: '100%'}}>Email</label>
                        <input id="email" type="email" name="email" className="form-control" value={profileData.email} onChange={handleInfoChange} readOnly={!isEditingInfo} />
                      </div>
                      <div className="mb-3">
                        <label htmlFor="phone" className="form-label" style={{textAlign: 'left', display: 'block', width: '100%'}}>Số điện thoại</label>
                        <input id="phone" type="tel" name="phone" className="form-control" value={profileData.phone || ''} onChange={handleInfoChange} readOnly={!isEditingInfo} placeholder="Chưa có số điện thoại" />
                      </div>
                      {isEditingInfo ? (
                        <div>
                          <button type="submit" className="btn btn-success me-2">Lưu thay đổi</button>
                          <button type="button" className="btn btn-secondary" onClick={() => setIsEditingInfo(false)}>Hủy</button>
                        </div>
                      ) : (
                        <button type="button" className="btn btn-primary" onClick={() => setIsEditingInfo(true)}>Sửa thông tin</button>
                      )}
                    </form>
                  </div>
                  <div className="tab-pane fade" id="nav-password">
                    <form onSubmit={handlePasswordSubmit}>
                      <div className="mb-3">
                        <label htmlFor="currentPassword" className="form-label" style={{textAlign: 'left', display: 'block', width: '100%'}}>Mật khẩu hiện tại</label>
                        <input id="currentPassword" type="password" name="currentPassword" className="form-control" value={passwordData.currentPassword} onChange={handlePasswordChange} required />
                      </div>
                      <div className="mb-3">
                        <label htmlFor="newPassword" className="form-label" style={{textAlign: 'left', display: 'block', width: '100%'}}>Mật khẩu mới</label>
                        <input id="newPassword" type="password" name="newPassword" className="form-control" value={passwordData.newPassword} onChange={handlePasswordChange} required />
                      </div>
                      <div className="mb-3">
                        <label htmlFor="confirmPassword" className="form-label" style={{textAlign: 'left', display: 'block', width: '100%'}}>Xác nhận mật khẩu mới</label>
                        <input id="confirmPassword" type="password" name="confirmPassword" className="form-control" value={passwordData.confirmPassword} onChange={handlePasswordChange} required />
                      </div>
                      <button type="submit" className="btn btn-danger">Đổi mật khẩu</button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;