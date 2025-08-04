import React, { useEffect, useState, useContext, useCallback } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import '../../styles/AdminPages.css'; 

const API_CUSTOMERS = 'http://localhost:5001/api/customers';
const API_USERS = 'http://localhost:5001/api/users';

const CustomerManagementPage = () => {
  const { token, user } = useContext(AuthContext);
  const [customers, setCustomers] = useState([]);
  const [users, setUsers] = useState([]); // Danh sách user có role Customer
  const [message, setMessage] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);
  const [search, setSearch] = useState('');
  const [newCustomer, setNewCustomer] = useState({
    user_id: '',
    company_name: '',
    contact_person: '',
    address: '',
    subscription_type: 'basic',
    priority_level: 'normal'
  });

  const fetchCustomers = useCallback(() => {
    if (token) {
      axios.get(API_CUSTOMERS, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setCustomers(res.data));
    }
  }, [token]);

  const fetchUsers = useCallback(() => {
    if (token) {
      axios.get(`${API_USERS}?role=Customer`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setUsers(res.data.filter(u => u.role_name === 'Customer')));
    }
  }, [token]);

  useEffect(() => {
    fetchCustomers();
    fetchUsers();
  }, [token, message, fetchCustomers, fetchUsers]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_CUSTOMERS, newCustomer, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Tạo khách hàng thành công!');
      setShowAdd(false);
      setNewCustomer({
        user_id: '',
        company_name: '',
        contact_person: '',
        address: '',
        subscription_type: 'basic',
        priority_level: 'normal'
      });
    } catch (err) {
      setMessage('Lỗi khi tạo khách hàng');
    }
  };

  const handleEdit = (customer) => {
    setEditCustomer({ ...customer });
    setShowEdit(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_CUSTOMERS}/${editCustomer.customer_id}`, editCustomer, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Cập nhật khách hàng thành công!');
      setShowEdit(false);
      setEditCustomer(null);
    } catch (err) {
      setMessage('Lỗi khi cập nhật khách hàng');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa khách hàng này?')) return;
    try {
      await axios.delete(`${API_CUSTOMERS}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Xóa khách hàng thành công!');
    } catch (err) {
      setMessage('Lỗi khi xóa khách hàng');
    }
  };

  // Tìm kiếm khách hàng
  const filteredCustomers = customers.filter(c =>
    (c.full_name && c.full_name.toLowerCase().includes(search.toLowerCase())) ||
    (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
    (c.company_name && c.company_name.toLowerCase().includes(search.toLowerCase())) ||
    (c.contact_person && c.contact_person.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="d-flex flex-column flex-md-row admin-page-container" style={{ minHeight: '100vh' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        {/* <AdminHeader user={user} /> */}
        <main className="container-fluid py-4">
          <div className="card admin-content-card">
            <div className="admin-card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title mb-0">Quản lý Khách hàng</h4>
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
                  placeholder="Tìm kiếm theo tên, email, công ty..."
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
                      <th>Tên user</th>
                      <th>Email</th>
                      <th>Công ty</th>
                      <th>Người liên hệ</th>
                      <th>Địa chỉ</th>
                      <th>Gói</th>
                      <th>Ưu tiên</th>
                      <th>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map(c => (
                      <tr key={c.customer_id}>
                        <td>{c.customer_id}</td>
                        <td>{c.full_name}</td>
                        <td>{c.email}</td>
                        <td>{c.company_name}</td>
                        <td>{c.contact_person}</td>
                        <td>{c.address}</td>
                        <td>{c.subscription_type}</td>
                        <td>{c.priority_level}</td>
                        <td>
                          <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(c)}>
                            Sửa
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.customer_id)}>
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
          {/* Modal thêm khách hàng */}
          {showAdd && (
            <div className="modal show d-block admin-modal" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleAdd}>
                    <div className="modal-header">
                      <h5 className="modal-title">Thêm khách hàng</h5>
                      <button type="button" className="btn-close" onClick={() => setShowAdd(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2">
                        <label className="form-label">User</label>
                        <select
                          className="form-select"
                          required
                          value={newCustomer.user_id}
                          onChange={e => setNewCustomer({ ...newCustomer, user_id: e.target.value })}
                        >
                          <option value="">-- Chọn user --</option>
                          {users.map(u => (
                            <option key={u.user_id} value={u.user_id}>
                              {u.full_name} ({u.email})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Công ty</label>
                        <input className="form-control" value={newCustomer.company_name}
                          onChange={e => setNewCustomer({ ...newCustomer, company_name: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Người liên hệ</label>
                        <input className="form-control" value={newCustomer.contact_person}
                          onChange={e => setNewCustomer({ ...newCustomer, contact_person: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Địa chỉ</label>
                        <input className="form-control" value={newCustomer.address}
                          onChange={e => setNewCustomer({ ...newCustomer, address: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Gói</label>
                        <select className="form-select" value={newCustomer.subscription_type}
                          onChange={e => setNewCustomer({ ...newCustomer, subscription_type: e.target.value })}>
                          <option value="basic">Basic</option>
                          <option value="premium">Premium</option>
                          <option value="enterprise">Enterprise</option>
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Ưu tiên</label>
                        <select className="form-select" value={newCustomer.priority_level}
                          onChange={e => setNewCustomer({ ...newCustomer, priority_level: e.target.value })}>
                          <option value="low">Thấp</option>
                          <option value="normal">Bình thường</option>
                          <option value="high">Cao</option>
                          <option value="critical">Khẩn cấp</option>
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
          {/* Modal sửa khách hàng */}
          {showEdit && editCustomer && (
            <div className="modal show d-block admin-modal" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleEditSubmit}>
                    <div className="modal-header">
                      <h5 className="modal-title">Sửa khách hàng</h5>
                      <button type="button" className="btn-close" onClick={() => setShowEdit(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2">
                        <label className="form-label">Công ty</label>
                        <input className="form-control" value={editCustomer.company_name}
                          onChange={e => setEditCustomer({ ...editCustomer, company_name: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Người liên hệ</label>
                        <input className="form-control" value={editCustomer.contact_person}
                          onChange={e => setEditCustomer({ ...editCustomer, contact_person: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Địa chỉ</label>
                        <input className="form-control" value={editCustomer.address}
                          onChange={e => setEditCustomer({ ...editCustomer, address: e.target.value })} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Gói</label>
                        <select className="form-select" value={editCustomer.subscription_type}
                          onChange={e => setEditCustomer({ ...editCustomer, subscription_type: e.target.value })}>
                          <option value="basic">Basic</option>
                          <option value="premium">Premium</option>
                          <option value="enterprise">Enterprise</option>
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Ưu tiên</label>
                        <select className="form-select" value={editCustomer.priority_level}
                          onChange={e => setEditCustomer({ ...editCustomer, priority_level: e.target.value })}>
                          <option value="low">Thấp</option>
                          <option value="normal">Bình thường</option>
                          <option value="high">Cao</option>
                          <option value="critical">Khẩn cấp</option>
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

export default CustomerManagementPage;