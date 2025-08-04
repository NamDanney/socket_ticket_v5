import React, { useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import '../../styles/AdminPages.css'; // <-- Thêm dòng này


const API_URL = 'http://localhost:5001/api/faqs';

const FaqManagementPage = () => {
  const { token, user } = useContext(AuthContext);
  const [faqs, setFaqs] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', category: '' });
  const [editFaq, setEditFaq] = useState(null);
  const [message, setMessage] = useState('');

  const fetchFaqs = useCallback(() => {
    if (token) {
      axios.get(`${API_URL}/all`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setFaqs(res.data))
        .catch(err => console.error("Lỗi khi tải FAQ:", err));
    }
  }, [token]);

  useEffect(() => {
    fetchFaqs();
  }, [fetchFaqs, message]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_URL, newFaq, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Thêm FAQ thành công!');
      setShowAdd(false);
      setNewFaq({ question: '', answer: '', category: '' });
    } catch (err) {
      setMessage('Lỗi khi thêm FAQ');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/${editFaq.faq_id}`, editFaq, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Cập nhật FAQ thành công!');
      setShowEdit(false);
      setEditFaq(null);
    } catch (err) {
      setMessage('Lỗi khi cập nhật FAQ');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa FAQ này?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Xóa FAQ thành công!');
    } catch (err) {
      setMessage('Lỗi khi xóa FAQ');
    }
  };

  return (
    <div className="d-flex flex-column flex-md-row admin-page-container" style={{ minHeight: '100vh' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        {/* <AdminHeader user={user} /> */}
        <main className="container-fluid py-4">
          <div className="card admin-content-card">
            <div className="admin-card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title mb-0">Quản lý FAQ</h4>
              <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
                <i className="bi bi-plus-circle me-2"></i> Thêm mới
              </button>
            </div>
            <div className="admin-card-body">
              {message && <div className="alert alert-info">{message}</div>}
              <div className="table-responsive">
                <table className="table table-hover align-middle admin-table">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Câu hỏi</th>
                      <th>Câu trả lời</th>
                      <th>Danh mục</th>
                      <th>Trạng thái</th>
                      <th>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {faqs.map(faq => (
                      <tr key={faq.faq_id}>
                        <td>{faq.faq_id}</td>
                        <td>{faq.question}</td>
                        <td>{faq.answer.substring(0, 100)}...</td>
                        <td>{faq.category || 'Chung'}</td>
                        <td>{faq.is_active ? <span className="badge bg-success">Hoạt động</span> : <span className="badge bg-secondary">Ẩn</span>}</td>
                        <td>
                          <button className="btn btn-sm btn-warning me-2" onClick={() => { setEditFaq(faq); setShowEdit(true); }}>Sửa</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(faq.faq_id)}>Xóa</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Modal Thêm */}
          {showAdd && (
            <div className="modal show d-block admin-modal" style={{ background: 'rgba(0,0,0,0.5)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleAddSubmit}>
                    <div className="modal-header">
                      <h5 className="modal-title">Thêm FAQ mới</h5>
                      <button type="button" className="btn-close" onClick={() => setShowAdd(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-3"><label>Câu hỏi</label><input type="text" className="form-control" value={newFaq.question} onChange={e => setNewFaq({ ...newFaq, question: e.target.value })} required /></div>
                      <div className="mb-3"><label>Câu trả lời</label><textarea className="form-control" rows="5" value={newFaq.answer} onChange={e => setNewFaq({ ...newFaq, answer: e.target.value })} required></textarea></div>
                      <div className="mb-3"><label>Danh mục</label><input type="text" className="form-control" value={newFaq.category} onChange={e => setNewFaq({ ...newFaq, category: e.target.value })} placeholder="Để trống nếu là danh mục chung" /></div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>Đóng</button>
                      <button type="submit" className="btn btn-primary">Thêm mới</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Modal Sửa */}
          {showEdit && editFaq && (
            <div className="modal show d-block admin-modal" style={{ background: 'rgba(0,0,0,0.5)' }}>
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleEditSubmit}>
                    <div className="modal-header">
                      <h5 className="modal-title">Sửa FAQ</h5>
                      <button type="button" className="btn-close" onClick={() => setShowEdit(false)}></button>
                    </div>
                    <div className="modal-body">
                      <div className="mb-3"><label>Câu hỏi</label><input type="text" className="form-control" value={editFaq.question} onChange={e => setEditFaq({ ...editFaq, question: e.target.value })} required /></div>
                      <div className="mb-3"><label>Câu trả lời</label><textarea className="form-control" rows="5" value={editFaq.answer} onChange={e => setEditFaq({ ...editFaq, answer: e.target.value })} required></textarea></div>
                      <div className="mb-3"><label>Danh mục</label><input type="text" className="form-control" value={editFaq.category} onChange={e => setEditFaq({ ...editFaq, category: e.target.value })} /></div>
                      <div className="mb-3"><label>Trạng thái</label><select className="form-select" value={editFaq.is_active ? 1 : 0} onChange={e => setEditFaq({ ...editFaq, is_active: e.target.value === "1" })}><option value="1">Hoạt động</option><option value="0">Ẩn</option></select></div>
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

export default FaqManagementPage;