import React, { useEffect, useState, useContext, useCallback } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import '../../styles/AdminPages.css'; // <-- Thêm dòng này

const API_URL = 'http://localhost:5001/api/departments';
const API_USERS = 'http://localhost:5001/api/users';

const DepartmentManagementPage = () => {
  const { token, user } = useContext(AuthContext);
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [newDept, setNewDept] = useState({ department_name: '', description: '', manager_id: '' });
  const [editDept, setEditDept] = useState(null);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');

  // Lấy danh sách phòng ban
  const fetchDepartments = useCallback(() => {
    if (token) {
      axios.get(API_URL, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setDepartments(res.data));
    }
  }, [token]);

  // Lấy danh sách user (để chọn trưởng phòng)
  const fetchUsers = useCallback(() => {
    if (token) {
      axios.get(API_USERS, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setUsers(res.data));
    }
  }, [token]);

  useEffect(() => {
    fetchDepartments();
    fetchUsers();
  }, [token, message, fetchDepartments, fetchUsers]);

  // Thêm phòng ban
  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_URL, newDept, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Tạo phòng ban thành công!');
      setShowAdd(false);
      setNewDept({ department_name: '', description: '', manager_id: '' });
    } catch (err) {
      setMessage('Lỗi khi tạo phòng ban');
    }
  };

  // Sửa phòng ban
  const handleEdit = (dept) => {
    setEditDept({
      ...dept,
      manager_id: dept.manager_id || ''
    });
    setShowEdit(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/${editDept.department_id}`, editDept, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Cập nhật phòng ban thành công!');
      setShowEdit(false);
      setEditDept(null);
    } catch (err) {
      setMessage('Lỗi khi cập nhật phòng ban');
    }
  };

  // Xóa phòng ban
  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa phòng ban này?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Xóa phòng ban thành công!');
    } catch (err) {
      setMessage('Lỗi khi xóa phòng ban');
    }
  };

  // Lọc phòng ban theo tên
  const filteredDepartments = departments.filter(d =>
    d.department_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="d-flex flex-column flex-md-row admin-page-container" style={{ minHeight: '100vh' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        <main className="container-fluid py-4">
          <div className="card admin-content-card">
            <div className="admin-card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title mb-0">Quản lý Phòng ban</h4>
              <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
                <i className="bi bi-plus-circle me-2"></i> Thêm mới
              </button>
            </div>
            <div className="admin-card-body">
              <div className="mb-4 admin-search-wrapper">
                <i className="bi bi-search search-icon"></i>
                <input
                  type="text"
                  className="form-control admin-search-input"
                  placeholder="Tìm kiếm theo tên phòng ban..."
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
                      <th>Tên phòng ban</th>
                      <th>Mô tả</th>
                      <th>Trưởng phòng</th>
                      <th>Trạng thái</th>
                      <th>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDepartments.map(d => (
                      <tr key={d.department_id}>
                        <td>{d.department_id}</td>
                        <td>{d.department_name}</td>
                        <td>{d.description}</td>
                        <td>{d.manager_name || 'Chưa có'}</td>
                        <td>
                          {d.is_active ? (
                            <span className="badge bg-success">Hoạt động</span>
                          ) : (
                            <span className="badge bg-secondary">Ngừng</span>
                          )}
                        </td>
                        <td>
                          <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(d)}>
                            Sửa
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(d.department_id)}>
                            Xóa
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          {/* Modal thêm phòng ban */}
          {showAdd && (
            <div className="modal show d-block admin-modal" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleAdd}>
                    <div className="modal-header">
                      <h5 className="modal-title">Thêm phòng ban</h5>
                      <button type="button" className="btn-close" onClick={() => setShowAdd(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2">
                        <label className="form-label">Tên phòng ban</label>
                        <input className="form-control" required value={newDept.department_name}
                          onChange={e => setNewDept({ ...newDept, department_name: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Mô tả</label>
                        <input className="form-control" value={newDept.description}
                          onChange={e => setNewDept({ ...newDept, description: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Trưởng phòng</label>
                        <select
                          className="form-select"
                          value={newDept.manager_id}
                          onChange={e => setNewDept({ ...newDept, manager_id: e.target.value })}
                        >
                          <option value="">-- Chọn trưởng phòng --</option>
                          {users.map(u => (
                            <option key={u.user_id} value={u.user_id}>{u.full_name}</option>
                          ))}
                        </select>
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
          {/* Modal sửa phòng ban */}
          {showEdit && editDept && (
            <div className="modal show d-block admin-modal" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleEditSubmit}>
                    <div className="modal-header">
                      <h5 className="modal-title">Sửa phòng ban</h5>
                      <button type="button" className="btn-close" onClick={() => setShowEdit(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2">
                        <label className="form-label">Tên phòng ban</label>
                        <input className="form-control" required value={editDept.department_name}
                          onChange={e => setEditDept({ ...editDept, department_name: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Mô tả</label>
                        <input className="form-control" value={editDept.description}
                          onChange={e => setEditDept({ ...editDept, description: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Trưởng phòng</label>
                        <select
                          className="form-select"
                          value={editDept.manager_id || ''}
                          onChange={e => setEditDept({ ...editDept, manager_id: e.target.value })}
                        >
                          <option value="">-- Chọn trưởng phòng --</option>
                          {users.map(u => (
                            <option key={u.user_id} value={u.user_id}>{u.full_name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Trạng thái</label>
                        <select
                          className="form-select"
                          value={editDept.is_active ? 1 : 0}
                          onChange={e => setEditDept({ ...editDept, is_active: Number(e.target.value) })}
                        >
                          <option value={1}>Hoạt động</option>
                          <option value={0}>Ngừng</option>
                        </select>
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={() => setShowEdit(false)}>Đóng</button>
                      <button type="submit" className="btn btn-success">Lưu thay đổi</button>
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

export default DepartmentManagementPage;