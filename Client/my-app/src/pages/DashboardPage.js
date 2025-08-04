import React, { useEffect, useState, useContext, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import SocketContext from '../context/SocketContext';
import ticketService from '../api/ticketService';
import '../styles/DashboardPage.css'; // Import file CSS mới

const DashboardPage = () => {
  const [tickets, setTickets] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { token } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const ticketsPerPage = 8;

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    try {
      if (token) {
        const [ticketsResponse, statusesResponse] = await Promise.all([
          ticketService.getAllTickets(token),
          ticketService.getAllStatuses(token)
        ]);
        setTickets(ticketsResponse.data);
        setStatuses(statusesResponse.data);
      }
    } catch (err) {
      setError('Không thể tải dữ liệu.');
    } finally {
      setLoading(false);
    }
  }, [token]); // Thêm dependency token

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]); // Gọi hàm fetch khi component mount

  useEffect(() => {
    if (socket) {
      // Khi có bất kỳ cập nhật nào liên quan đến danh sách ticket,
      // chúng ta sẽ gọi lại hàm fetch để lấy dữ liệu mới nhất từ server.
      const handleTicketListChange = () => {
        fetchInitialData();
      };

      socket.on('ticket_list_updated', handleTicketListChange);
      socket.on('new_ticket_created', handleTicketListChange);

      return () => {
        socket.off('ticket_list_updated', handleTicketListChange);
        socket.off('new_ticket_created', handleTicketListChange);
      };
    }
  }, [socket, fetchInitialData]); // Thêm fetchInitialData vào dependency

  const priorityMap = {
    low: 'Thấp',
    normal: 'Bình thường',
    high: 'Cao',
    critical: 'Khẩn cấp'
  };

  const priorityClasses = {
    low: 'priority-low',
    normal: 'priority-normal',
    high: 'priority-high',
    critical: 'priority-critical'
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) || ticket.ticket_number.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter ? ticket.status_id === Number(statusFilter) : true;
    const matchesPriority = priorityFilter ? ticket.priority === priorityFilter : true;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Logic phân trang
  const indexOfLastTicket = currentPage * ticketsPerPage;
  const indexOfFirstTicket = indexOfLastTicket - ticketsPerPage;
  const currentTickets = filteredTickets.slice(indexOfFirstTicket, indexOfLastTicket);
  const totalPages = Math.ceil(filteredTickets.length / ticketsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Hàm xử lý khi thay đổi bộ lọc
  const handleFilterChange = (setter, value) => {
    setter(value);
    setCurrentPage(1); // Reset về trang đầu tiên khi lọc
  };

  if (loading) return <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}><div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading...</span></div></div>;
  if (error) return <div className="alert alert-danger m-3">{error}</div>;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Bảng điều khiển Ticket</h1>
        <Link to="/create-ticket" className="btn btn-primary fw-bold shadow-sm">
          <i className="bi bi-plus-circle me-2"></i>Tạo Ticket Mới
        </Link>
      </header>

      <div className="dashboard-controls">
        <div className="search-input-wrapper">
          <i className="bi bi-search"></i>
          <input
            type="text"
            className="form-control"
            placeholder="Tìm kiếm theo tiêu đề hoặc mã ticket..."
            value={searchTerm}
            onChange={e => handleFilterChange(setSearchTerm, e.target.value)}
          />
        </div>
        <select className="form-select" style={{ width: 'auto', minWidth: '200px' }} value={statusFilter} onChange={e => handleFilterChange(setStatusFilter, e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          {statuses.map(s => <option key={s.status_id} value={s.status_id}>{s.status_name}</option>)}
        </select>
        <select className="form-select" style={{ width: 'auto', minWidth: '200px' }} value={priorityFilter} onChange={e => handleFilterChange(setPriorityFilter, e.target.value)}>
          <option value="">Tất cả độ ưu tiên</option>
          {Object.entries(priorityMap).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
        </select>
      </div>

      <div className="table-responsive">
        <table className="ticket-table">
          {/* SỬA LỖI: Dùng colgroup để căn chỉnh cột chuẩn hơn */}
          <colgroup>
            <col className="col-ticket-number" />
            <col className="col-subject" />
            <col className="col-status" />
            <col className="col-priority" />
            <col className="col-date" />
            <col className="col-action" />
          </colgroup>
          <thead>
            <tr>
              <th className="text-center">Mã ticket</th>
              <th className="text-center">Tiêu đề</th>
              <th className="text-center">Trạng thái</th>
              <th className="text-center">Độ ưu tiên</th>
              <th className="text-center">Ngày tạo</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {currentTickets.length > 0 ? (
              currentTickets.map(ticket => (
                <tr key={ticket.ticket_id}>
                  <td><span className="ticket-number">{ticket.ticket_number}</span></td>
                  <td><span className="ticket-subject">{ticket.subject}</span></td>
                  <td className="text-center"><span className="status-badge" style={{ backgroundColor: ticket.color_code, color: '#fff' }}>{ticket.status_name}</span></td>
                  <td className="text-center"><span className={`priority-badge ${priorityClasses[ticket.priority]}`}>{priorityMap[ticket.priority]}</span></td>
                  <td className="text-center">{new Date(ticket.created_at).toLocaleDateString('vi-VN')}</td>
                  <td className="text-center">
                    <Link to={`/ticket/${ticket.ticket_id}`} className="btn btn-sm btn-outline-primary">
                      Xem chi tiết
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center p-5">
                  <div className="text-muted">
                    <i className="bi bi-inbox fs-1 mb-3 d-block"></i>
                    <h4>Không tìm thấy ticket nào</h4>
                    <p>Vui lòng thử lại với bộ lọc khác hoặc tạo một ticket mới.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <nav className="pagination-container">
          <ul className="pagination">
            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => paginate(currentPage - 1)}>&laquo;</button>
            </li>
            {[...Array(totalPages).keys()].map(number => (
              <li key={number + 1} className={`page-item ${currentPage === number + 1 ? 'active' : ''}`}>
                <button onClick={() => paginate(number + 1)} className="page-link">
                  {number + 1}
                </button>
              </li>
            ))}
            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => paginate(currentPage + 1)}>&raquo;</button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
};

export default DashboardPage;