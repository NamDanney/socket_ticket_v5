import React, { useEffect, useState, useContext, useCallback } from 'react';
import AuthContext from '../../context/AuthContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import axios from 'axios';

const API_SLA_POLICIES = 'http://localhost:5001/api/sla-policies';

const SlaPolicyPage = () => {
  const { token, user } = useContext(AuthContext);
  const [policies, setPolicies] = useState([]);
  const [message, setMessage] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [newPolicy, setNewPolicy] = useState({
    policy_name: '', customer_type: '', priority: '', response_time_hours: '', resolution_time_hours: '', is_active: 1
  });
  const [editPolicy, setEditPolicy] = useState(null);

  const fetchPolicies = useCallback(async () => {
    try {
      const res = await fetch(API_SLA_POLICIES, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setPolicies(data);
    } catch (err) {
      setMessage('Lỗi khi tải chính sách SLA');
    }
  }, [token]);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_SLA_POLICIES, newPolicy, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Thêm chính sách SLA thành công!');
      setShowAdd(false);
      setNewPolicy({ policy_name: '', customer_type: '', priority: '', response_time_hours: '', resolution_time_hours: '', is_active: 1 });
      fetchPolicies();
    } catch (err) {
      setMessage('Lỗi khi thêm chính sách SLA');
    }
  };

  const handleEdit = (policy) => {
    setEditPolicy({ ...policy });
    setShowEdit(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_SLA_POLICIES}/${editPolicy.sla_id}`, editPolicy, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Cập nhật chính sách SLA thành công!');
      setShowEdit(false);
      setEditPolicy(null);
      fetchPolicies();
    } catch (err) {
      setMessage('Lỗi khi cập nhật chính sách SLA');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa chính sách này?')) return;
    try {
      await axios.delete(`${API_SLA_POLICIES}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Xóa chính sách SLA thành công!');
      fetchPolicies();
    } catch (err) {
      setMessage('Lỗi khi xóa chính sách SLA');
    }
  };

  return (
    <div className="d-flex flex-column flex-md-row admin-page-container" style={{ minHeight: '100vh' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        <main className="container-fluid py-4">
          <div className="card admin-content-card">
            <div className="admin-card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title mb-0">Chính sách SLA</h4>
              <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
                <i className="bi bi-plus-circle me-2"></i>Thêm mới
              </button>
            </div>
            <div className="admin-card-body">
              {message && <div className="alert alert-info">{message}</div>}
              <div className="table-responsive">
                <table className="table table-hover align-middle admin-table">
                  <thead>
                    <tr>
                      <th>Tên chính sách</th>
                      <th>Loại khách hàng</th>
                      <th>Độ ưu tiên</th>
                      <th>Thời gian phản hồi (giờ)</th>
                      <th>Thời gian giải quyết (giờ)</th>
                      <th>Trạng thái</th>
                      <th>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {policies.map(policy => (
                      <tr key={policy.sla_id}>
                        <td>{policy.policy_name}</td>
                        <td>{policy.customer_type}</td>
                        <td>{policy.priority}</td>
                        <td>{policy.response_time_hours}</td>
                        <td>{policy.resolution_time_hours}</td>
                        <td>
                          <span className={`badge ${policy.is_active ? 'bg-success' : 'bg-secondary'}`}>
                            {policy.is_active ? 'Hoạt động' : 'Ngừng'}
                          </span>
                        </td>
                        <td>
                          <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(policy)}>Sửa</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(policy.sla_id)}>Xóa</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {policies.length === 0 && <div className="text-center p-3">Không có chính sách SLA nào.</div>}
              </div>
            </div>
          </div>
          {/* Modal thêm */}
          {showAdd && (
            <div className="modal show d-block admin-modal" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleAdd}>
                    <div className="modal-header">
                      <h5 className="modal-title">Thêm chính sách SLA</h5>
                      <button type="button" className="btn-close" onClick={() => setShowAdd(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2"><label>Tên chính sách</label><input className="form-control" required value={newPolicy.policy_name} onChange={e => setNewPolicy({ ...newPolicy, policy_name: e.target.value })} /></div>
                      <div className="mb-2"><label>Loại khách hàng</label>
                        <select className="form-select" required value={newPolicy.customer_type} onChange={e => setNewPolicy({ ...newPolicy, customer_type: e.target.value })}>
                          <option value="">Chọn loại</option>
                          <option value="basic">Basic</option>
                          <option value="premium">Premium</option>
                          <option value="enterprise">Enterprise</option>
                        </select>
                      </div>
                      <div className="mb-2"><label>Độ ưu tiên</label>
                        <select className="form-select" required value={newPolicy.priority} onChange={e => setNewPolicy({ ...newPolicy, priority: e.target.value })}>
                          <option value="">Chọn ưu tiên</option>
                          <option value="low">Thấp</option>
                          <option value="normal">Bình thường</option>
                          <option value="high">Cao</option>
                          <option value="critical">Khẩn cấp</option>
                        </select>
                      </div>
                      <div className="mb-2"><label>Thời gian phản hồi (giờ)</label><input className="form-control" type="number" required value={newPolicy.response_time_hours} onChange={e => setNewPolicy({ ...newPolicy, response_time_hours: e.target.value })} /></div>
                      <div className="mb-2"><label>Thời gian giải quyết (giờ)</label><input className="form-control" type="number" required value={newPolicy.resolution_time_hours} onChange={e => setNewPolicy({ ...newPolicy, resolution_time_hours: e.target.value })} /></div>
                      <div className="mb-2"><label>Trạng thái</label>
                        <select className="form-select" value={newPolicy.is_active} onChange={e => setNewPolicy({ ...newPolicy, is_active: Number(e.target.value) })}>
                          <option value={1}>Hoạt động</option>
                          <option value={0}>Ngừng</option>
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
          {/* Modal sửa */}
          {showEdit && editPolicy && (
            <div className="modal show d-block admin-modal" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleEditSubmit}>
                    <div className="modal-header">
                      <h5 className="modal-title">Sửa chính sách SLA</h5>
                      <button type="button" className="btn-close" onClick={() => setShowEdit(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-2"><label>Tên chính sách</label><input className="form-control" required value={editPolicy.policy_name} onChange={e => setEditPolicy({ ...editPolicy, policy_name: e.target.value })} /></div>
                      <div className="mb-2"><label>Loại khách hàng</label>
                        <select className="form-select" required value={editPolicy.customer_type} onChange={e => setEditPolicy({ ...editPolicy, customer_type: e.target.value })}>
                          <option value="basic">Basic</option>
                          <option value="premium">Premium</option>
                          <option value="enterprise">Enterprise</option>
                        </select>
                      </div>
                      <div className="mb-2"><label>Độ ưu tiên</label>
                        <select className="form-select" required value={editPolicy.priority} onChange={e => setEditPolicy({ ...editPolicy, priority: e.target.value })}>
                          <option value="low">Thấp</option>
                          <option value="normal">Bình thường</option>
                          <option value="high">Cao</option>
                          <option value="critical">Khẩn cấp</option>
                        </select>
                      </div>
                      <div className="mb-2"><label>Thời gian phản hồi (giờ)</label><input className="form-control" type="number" required value={editPolicy.response_time_hours} onChange={e => setEditPolicy({ ...editPolicy, response_time_hours: e.target.value })} /></div>
                      <div className="mb-2"><label>Thời gian giải quyết (giờ)</label><input className="form-control" type="number" required value={editPolicy.resolution_time_hours} onChange={e => setEditPolicy({ ...editPolicy, resolution_time_hours: e.target.value })} /></div>
                      <div className="mb-2"><label>Trạng thái</label>
                        <select className="form-select" value={editPolicy.is_active} onChange={e => setEditPolicy({ ...editPolicy, is_active: Number(e.target.value) })}>
                          <option value={1}>Hoạt động</option>
                          <option value={0}>Ngừng</option>
                        </select>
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

export default SlaPolicyPage;