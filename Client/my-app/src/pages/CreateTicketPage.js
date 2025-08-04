import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import ticketService from '../api/ticketService';
import '../styles/CreateTicketPage.css'; 

const CreateTicketPage = () => {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [priority, setPriority] = useState('normal');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        if (token) {
          const response = await ticketService.getAllCategories(token);
          setCategories(response.data);
          if (response.data.length > 0) {
            setCategoryId(response.data[0].category_id);
          }
        }
      } catch (err) {
        setError('Không thể tải danh sách danh mục.');
      }
    };
    fetchCategories();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!categoryId) {
      setError('Vui lòng chọn một danh mục.');
      setLoading(false);
      return;
    }

    const ticketData = { subject, description, category_id: categoryId, priority };

    try {
      await ticketService.createTicket(ticketData, token);
      setSuccess('Tạo ticket thành công! Bạn sẽ được chuyển về trang chủ sau giây lát.');
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tạo ticket.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-ticket-container">
      <div className="card ticket-form-card">
        <div className="ticket-form-header">
          <div className="icon"><i className="bi bi-pencil-square"></i></div>
          <h3 className="fw-bold mb-1">Tạo Yêu Cầu Hỗ Trợ Mới</h3>
          <p className="mb-0">Vui lòng điền đầy đủ thông tin bên dưới.</p>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            {error && <div className="alert alert-danger">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <div className="mb-4">
              <label htmlFor="subject" className="form-label">Tiêu đề</label>
              <input
                type="text"
                id="subject"
                className="form-control form-control-lg"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Ví dụ: Lỗi không thể đăng nhập"
                required
              />
            </div>

            <div className="row mb-4">
              <div className="col-md-6">
                <label htmlFor="category" className="form-label">Danh mục</label>
                <select id="category" className="form-select form-select-lg" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                  <option value="" disabled>-- Chọn danh mục --</option>
                  {categories.map(cat => (
                    <option key={cat.category_id} value={cat.category_id}>{cat.category_name}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label htmlFor="priority" className="form-label">Độ ưu tiên</label>
                <select id="priority" className="form-select form-select-lg" value={priority} onChange={(e) => setPriority(e.target.value)}>
                  <option value="low">Thấp</option>
                  <option value="normal">Bình thường</option>
                  <option value="high">Cao</option>
                  <option value="critical">Khẩn cấp</option>
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="description" className="form-label">Mô tả chi tiết</label>
              <textarea
                id="description"
                className="form-control form-control-lg"
                rows="5"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả chi tiết vấn đề bạn đang gặp phải..."
                required
              ></textarea>
            </div>

            <div className="d-grid">
              <button type="submit" className="btn btn-primary btn-lg fw-bold" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Đang gửi...
                  </>
                ) : (
                  'Gửi Yêu Cầu'
                )}
              </button>
            </div>
            <div className="text-center mt-3">
              <Link to="/" className="text-muted small">Quay lại Dashboard</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateTicketPage;