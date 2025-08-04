import React, { useEffect, useState, useContext, useCallback } from 'react';
import AuthContext from '../../context/AuthContext';
import SocketContext from '../../context/SocketContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import '../../styles/AdminPages.css';

const API_SESSIONS = 'http://localhost:5001/api/websocket-sessions';

const WebsocketSessionPage = () => {
  const { token, user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const [sessions, setSessions] = useState([]);
  const [message, setMessage] = useState('');

  const fetchSessions = useCallback(() => {
    if (token) {
      axios.get(API_SESSIONS, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setSessions(res.data))
        .catch(err => console.error("Lỗi khi tải phiên WebSocket:", err));
    }
  }, [token]);

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 10000); // cập nhật mỗi 10s
    return () => clearInterval(interval);
  }, [fetchSessions]);

  useEffect(() => {
    if (socket) {
      const handleSessionsUpdated = () => {
        fetchSessions();
      };
      socket.on('websocket_sessions_updated', handleSessionsUpdated);
      return () => socket.off('websocket_sessions_updated', handleSessionsUpdated);
    }
  }, [socket, fetchSessions]);

  const handleForceLogout = async (userId) => {
    if (!window.confirm(`Bạn chắc chắn muốn đăng xuất người dùng ID: ${userId}?`)) return;
    try {
      await axios.post(`${API_SESSIONS}/force-logout/${userId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage(`Đã gửi yêu cầu đăng xuất cho người dùng ID: ${userId}`);
      fetchSessions(); // Tải lại danh sách
    } catch (err) {
      setMessage('Lỗi khi đăng xuất từ xa');
    }
  };

  return (
    <div className="d-flex flex-column flex-md-row admin-page-container" style={{ minHeight: '100vh' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        <main className="container-fluid py-4">
          <div className="card admin-content-card">
            <div className="admin-card-header">
              <h4 className="card-title mb-0">Quản lý Phiên Kết Nối (WebSocket)</h4>
            </div>
            <div className="admin-card-body">
              {message && <div className="alert alert-info">{message}</div>}
              <div className="table-responsive">
                <table className="table table-hover align-middle admin-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Socket ID</th>
                      <th>Thời gian kết nối</th>
                      <th>Hoạt động gần nhất</th>
                      <th>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map(s => (
                      <tr key={s.session_id}>
                        <td>{s.full_name}</td>
                        <td>{s.email}</td>
                        <td>{s.socket_id}</td>
                        <td>{new Date(s.connected_at).toLocaleString()}</td>
                        <td>{new Date(s.last_activity).toLocaleString()}</td>
                        <td>
                          <button className="btn btn-sm btn-danger" onClick={() => handleForceLogout(s.user_id)}>
                            <i className="bi bi-box-arrow-right me-1"></i> Đăng xuất
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {sessions.length === 0 && <div className="text-center p-3">Không có phiên hoạt động.</div>}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default WebsocketSessionPage;