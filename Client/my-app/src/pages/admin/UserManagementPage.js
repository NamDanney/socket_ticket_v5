import React, { useState, useEffect, useContext } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import '../../styles/AdminPages.css';

const API_URL = 'http://localhost:5001/api/users';

const UserManagementPage = () => {
  const { token, user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [message, setMessage] = useState('');
  const [editUser, setEditUser] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false); // Sửa: Thêm state này
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', full_name: '' });
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (token) {
      axios.get(API_URL, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setUsers(res.data));
      axios.get(`${API_URL}/roles`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setRoles(res.data));
    }
  }, [token, message]);

  const handleRoleChange = async (userId, roleId) => {
    try {
      await axios.post(`${API_URL}/assign-role`, {
        user_id: userId,
        role_id: roleId
      }, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Cập nhật vai trò thành công!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Lỗi khi cập nhật vai trò');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa user này?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Xóa user thành công!');
    } catch (err) {
      setMessage('Lỗi khi xóa user');
    }
  };

  const handleEdit = (user) => {
    setEditUser({ ...user });
    setShowEdit(true); // Sửa: Hiển thị modal
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/${editUser.user_id}`, {
        full_name: editUser.full_name,
        email: editUser.email
      }, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Cập nhật user thành công!');
      setEditUser(null);
      setShowEdit(false); // Sửa: Ẩn modal sau khi thành công
    } catch (err) {
      setMessage('Lỗi khi cập nhật user');
    }
  };

  const handleAdd = async (e) => { // Sửa: Đổi tên thành handleAdd
    e.preventDefault();
    try {
      await axios.post(API_URL, newUser, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Tạo user thành công!');
      setShowAdd(false);
      setNewUser({ username: '', email: '', password: '', full_name: '' });
    } catch (err) {
      setMessage(err.response?.data?.message || JSON.stringify(err.response?.data) || 'Lỗi khi tạo user');
    }
  };

  const handleToggleActive = async (userId, newStatus) => {
    try {
      await axios.patch(`${API_URL}/${userId}/active`, { is_active: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Cập nhật trạng thái hoạt động thành công!');
    } catch (err) {
      setMessage('Lỗi khi cập nhật trạng thái hoạt động');
    }
  };

  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.full_name && u.full_name.toLowerCase().includes(search.toLowerCase()))
  );

  const isAdmin = user && user.role === 'Admin';

  return (
    <div className="d-flex flex-column flex-md-row admin-page-container" style={{ minHeight: '100vh' }}>
      <AdminSidebar />
      <div className="flex-grow-1">
        {/* <AdminHeader user={user} />  <-- XÓA HOẶC COMMENT DÒNG NÀY */ }
        <main className="container-fluid py-4">
          <div className="card admin-content-card">
            <div className="admin-card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title mb-0">Quản lý Người dùng</h4>
              {isAdmin && (
                <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
                  <i className="bi bi-plus-circle me-2"></i>Thêm mới
                </button>
              )}
            </div>
            <div className="admin-card-body">
              <div className="mb-4 admin-search-wrapper">
                <i className="bi bi-search search-icon"></i>
                <input
                  type="text"
                  className="form-control admin-search-input"
                  placeholder="Tìm kiếm theo tên, email, username..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              {message && <div className="alert alert-info">{message}</div>}
              <div className="table-responsive">
                <table className="table table-hover align-middle admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Tên đăng nhập</th>
                      <th>Email</th>
                      <th>Họ tên</th>
                      <th>Vai trò</th>
                      <th>Trạng thái</th>
                      {isAdmin && <th>Hành động</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(u => (
                      <tr key={u.user_id}>
                        <td>{u.user_id}</td>
                        <td>{u.username}</td>
                        <td>
                          {editUser && editUser.user_id === u.user_id ? (
                            <input className="form-control" value={editUser.email}
                              onChange={e => setEditUser({ ...editUser, email: e.target.value })} />
                          ) : u.email}
                        </td>
                        <td>
                          {editUser && editUser.user_id === u.user_id ? (
                            <input className="form-control" value={editUser.full_name}
                              onChange={e => setEditUser({ ...editUser, full_name: e.target.value })} />
                          ) : u.full_name}
                        </td>
                        <td>
                          {isAdmin && editUser && editUser.user_id === u.user_id ? (
                            <select
                              className="form-select form-select-sm"
                              value={editUser.role_id || ''}
                              onChange={e => handleRoleChange(editUser.user_id, e.target.value)}
                              disabled={editUser.role_name === 'Admin'}
                            >
                              <option value="" disabled>Chọn vai trò</option>
                              {roles.map(role => (
                                <option key={role.role_id} value={role.role_id}>{role.role_name}</option>
                              ))}
                            </select>
                          ) : (
                            <span className="badge bg-primary">{u.role_name || 'Chưa có'}</span>
                          )}
                        </td>
                        <td>
                          {u.is_active ? (
                            <span className="badge bg-success">Hoạt động</span>
                          ) : (
                            <span className="badge bg-secondary">Ngừng</span>
                          )}
                        </td>
                        {isAdmin && (
                          <td>
                            {editUser && editUser.user_id === u.user_id ? (
                              <>
                                <button className="btn btn-sm btn-primary me-2 mb-1 mb-md-0" onClick={handleEditSubmit}>Lưu</button>
                                <button className="btn btn-sm btn-secondary" onClick={() => setEditUser(null)}>Hủy</button>
                              </>
                            ) : (
                              <>
                                <button className="btn btn-sm btn-warning me-2 mb-1 mb-md-0" onClick={() => handleEdit(u)}>Sửa</button>
                                <button className="btn btn-sm btn-danger me-2 mb-1 mb-md-0" onClick={() => handleDelete(u.user_id)}>Xóa</button>
                                <button
                                  className={`btn btn-sm ${u.is_active ? 'btn-danger' : 'btn-success'}`}
                                  onClick={() => handleToggleActive(u.user_id, !u.is_active)}
                                >
                                  {u.is_active ? 'Khóa' : 'Kích hoạt'}
                                </button>
                              </>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          {/* Modal thêm user */}
          {showAdd && (
            <div className="modal show d-block admin-modal" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleAdd}>
                    <div className="modal-header">
                      <h5 className="modal-title">Thêm người dùng mới</h5>
                      <button type="button" className="btn-close" onClick={() => setShowAdd(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-3">
                        <label className="form-label">Tên đăng nhập</label>
                        <input className="form-control" required value={newUser.username}
                          onChange={e => setNewUser({ ...newUser, username: e.target.value })} />
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Email</label>
                        <input className="form-control" type="email" required value={newUser.email}
                          onChange={e => setNewUser({ ...newUser, email: e.target.value })} />
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Mật khẩu</label>
                        <input className="form-control" type="password" required value={newUser.password}
                          onChange={e => setNewUser({ ...newUser, password: e.target.value })} />
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Họ tên</label>
                        <input className="form-control" required value={newUser.full_name}
                          onChange={e => setNewUser({ ...newUser, full_name: e.target.value })} />
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Đóng</button>
                      <button type="submit" className="btn btn-success">Thêm mới</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
          {/* Modal sửa user */}
          {showEdit && editUser && (
            <div className="modal show d-block admin-modal" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleEditSubmit}>
                    <div className="modal-header">
                      <h5 className="modal-title">Sửa thông tin người dùng</h5>
                      <button type="button" className="btn-close" onClick={() => setShowEdit(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-3">
                        <label className="form-label">Email</label>
                        <input className="form-control" type="email" required value={editUser.email}
                          onChange={e => setEditUser({ ...editUser, email: e.target.value })} />
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Họ tên</label>
                        <input className="form-control" required value={editUser.full_name}
                          onChange={e => setEditUser({ ...editUser, full_name: e.target.value })} />
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={() => setShowEdit(false)}>Đóng</button>
                      <button type="submit" className="btn btn-primary">Lưu thay đổi</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default UserManagementPage;