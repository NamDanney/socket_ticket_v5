import React, { useEffect, useState, useContext, useCallback } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Link } from 'react-router-dom';
import '../../styles/AdminPages.css';



const API_TICKETS = 'http://localhost:5001/api/tickets';
const API_USERS = 'http://localhost:5001/api/users';

const TicketManagementPage = () => {
  const { token, user } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [message, setMessage] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyTicket, setHistoryTicket] = useState(null);
  const [search, setSearch] = useState('');

  // Hàm load lại danh sách ticket
  const fetchTickets = useCallback(() => {
    if (token) {
      axios.get(API_TICKETS, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setTickets(res.data));
    }
  }, [token]);

  // Hàm load lại danh sách kỹ thuật viên
  const fetchTechnicians = useCallback(() => {
    if (token) {
      axios.get(`${API_USERS}?role=Technician`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setTechnicians(res.data.filter(u => u.role_name === 'Technician')));
    }
  }, [token]);

  useEffect(() => {
    fetchTickets();
    fetchTechnicians();
  }, [fetchTickets, fetchTechnicians]);

  // Phân công kỹ thuật viên
  const handleAssignTechnician = async (ticketId, technicianId) => {
    if (!technicianId) return;
    try {
      await axios.patch(`${API_TICKETS}/${ticketId}/assign`, { technician_id: technicianId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Phân công kỹ thuật viên thành công!');
      fetchTickets(); // Tải lại danh sách ticket để cập nhật giao diện
    } catch (err) {
      setMessage(err.response?.data?.message || 'Lỗi khi phân công kỹ thuật viên');
    }
  };


  // Xem lịch sử thay đổi ticket
  const handleShowHistory = async (ticket) => {
    setHistoryTicket(ticket);
    setShowHistory(true);
    try {
      const res = await axios.get(`${API_TICKETS}/${ticket.ticket_id}/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(res.data);
    } catch (err) {
      setHistory([]);
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa ticket này?')) return;
    try {
      await axios.delete(`${API_TICKETS}/${ticketId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Xóa ticket thành công!');
      fetchTickets();
    } catch (err) {
      setMessage('Lỗi khi xóa ticket');
    }
  };

  // Lọc tickets theo tìm kiếm
  const filteredTickets = tickets.filter(ticket =>
    ticket.ticket_number.toLowerCase().includes(search.toLowerCase()) ||
    ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
    (ticket.customer_name && ticket.customer_name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="d-flex flex-column flex-md-row" style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        {/* <AdminHeader user={user} /> */}
        <main className="container-fluid py-4">
          <div className="card shadow mb-4 admin-content-card">
            <div className="card-body admin-card-body">
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Tìm kiếm theo mã ticket hoặc tiêu đề..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ maxWidth: 350, display: 'inline-block' }}
                />
              </div>
              {message && <div className="alert alert-info">{message}</div>}
              <div className="table-responsive">
                <table className="table table-hover table-bordered align-middle" style={{ minWidth: 1000 }}>
                  <thead className="table-light">
                    <tr>
                      <th>Mã Ticket</th>
                      <th>Tiêu đề</th>
                      <th>Khách hàng</th>
                      <th>Trạng thái</th>
                      <th>Trạng thái SLA</th> 
                      <th>Kỹ thuật viên</th>
                      <th>Ngày tạo</th>
                      <th>Phân công</th>
                      <th colSpan={2} className="text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTickets.map(ticket => (
                      <tr key={ticket.ticket_id}>
                        <td>
                          <span className="badge bg-secondary">{ticket.ticket_number}</span>
                        </td>
                        <td>{ticket.subject}</td>
                        <td>
                          <span className="badge bg-success">{ticket.customer_name || ''}</span>
                        </td>
                        <td>
                          <span className="badge" style={{ background: ticket.color_code, color: '#fff' }}>
                            {ticket.status_name}
                          </span>
                        </td>
                        {/* <-- Thêm ô mới --> */}
                        <td>
                          {ticket.is_resolution_breached ? (
                            <span className="badge bg-danger">Vi phạm giải quyết</span>
                          ) : ticket.is_response_breached ? (
                            <span className="badge bg-warning text-dark">Vi phạm phản hồi</span>
                          ) : (
                            <span className="badge bg-success">Đúng hạn</span>
                          )}
                        </td>
                        <td>
                          <span className={`badge ${ticket.technician_name ? 'bg-primary' : 'bg-warning text-dark'}`}>
                            {ticket.technician_name || 'Chưa gán'}
                          </span>
                        </td>
                        <td>{new Date(ticket.created_at).toLocaleString()}</td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={ticket.technician_user_id || ''}
                            onChange={e => handleAssignTechnician(ticket.ticket_id, e.target.value)}
                          >
                            <option value="">Chọn kỹ thuật viên</option>
                            {technicians.map(tech => (
                              <option key={tech.user_id} value={tech.user_id}>{tech.full_name}</option>
                            ))}
                          </select>
                        </td>
                        <td className="text-center">
                          <Link to={`/ticket/${ticket.ticket_id}`} className="btn btn-sm btn-info me-1 mb-1">
                            <i className="bi bi-eye"></i> Xem
                          </Link>
                          <button className="btn btn-sm btn-secondary me-1 mb-1" onClick={() => handleShowHistory(ticket)}>
                            <i className="bi bi-clock-history"></i> Lịch sử
                          </button>
                          <button
                            className="btn btn-sm btn-danger mb-1"
                            onClick={() => handleDeleteTicket(ticket.ticket_id)}
                          >
                            <i className="bi bi-trash"></i> Xóa
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          {/* Modal hiển thị lịch sử thay đổi */}
          {showHistory && (
            <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
              <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content border-0 shadow">
                  <div className="modal-header bg-info text-white">
                    <h5 className="modal-title">
                      Lịch sử thay đổi Ticket: <span className="badge bg-secondary">{historyTicket?.ticket_number}</span>
                    </h5>
                    <button type="button" className="btn-close" onClick={() => setShowHistory(false)}></button>
                  </div>
                  <div className="modal-body" style={{ maxHeight: 400, overflowY: 'auto' }}>
                    {history.length > 0 ? (
                      <table className="table table-bordered table-sm">
                        <thead className="table-light">
                          <tr>
                            <th>Thời gian</th>
                            <th>Người thay đổi (ID)</th>
                            <th>Trường thay đổi</th>
                            <th>Giá trị cũ</th>
                            <th>Giá trị mới</th>
                            <th>Lý do</th>
                          </tr>
                        </thead>
                        <tbody>
                          {history.map(h => (
                            <tr key={h.history_id || h.created_at}>
                              <td>{new Date(h.created_at).toLocaleString()}</td>
                              <td>{h.changed_by}</td>
                              <td>{h.field_name}</td>
                              <td>{h.old_value}</td>
                              <td>{h.new_value}</td>
                              <td>{h.change_reason}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <div>Chưa có lịch sử thay đổi.</div>
                    )}
                  </div>
                  <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={() => setShowHistory(false)}>Đóng</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default TicketManagementPage;