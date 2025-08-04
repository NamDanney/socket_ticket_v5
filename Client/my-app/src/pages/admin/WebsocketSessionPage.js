import React, { useEffect, useState, useContext, useCallback } from 'react';
import AuthContext from '../../context/AuthContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import '../../styles/AdminPages.css';

const API_ACTIVITIES = 'http://localhost:5001/api/reports/recent-activities';

const WebsocketSessionPage = () => {
  const { token, user } = useContext(AuthContext);
  const [activities, setActivities] = useState([]);
  const [message, setMessage] = useState('');

  const fetchActivities = useCallback(async () => {
    try {
      const res = await fetch(API_ACTIVITIES, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setActivities(data);
    } catch (err) {
      setMessage('Lỗi khi tải hoạt động gần đây');
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchActivities();
    }
    // Tự động reload mỗi 10s
    const interval = setInterval(() => {
      if (token) fetchActivities();
    }, 10000);
    return () => clearInterval(interval);
  }, [token, fetchActivities]);

  return (
    <div className="d-flex flex-column flex-md-row admin-page-container" style={{ minHeight: '100vh' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        <main className="container-fluid py-4">
          <div className="card admin-content-card">
            <div className="admin-card-header">
              <h4 className="card-title mb-0">Hoạt động gần đây của hệ thống</h4>
            </div>
            <div className="admin-card-body">
              {message && <div className="alert alert-info">{message}</div>}
              <div className="table-responsive">
                <table className="table table-hover align-middle admin-table">
                  <thead>
                    <tr>
                      <th>Thời gian</th>
                      <th>Người dùng</th>
                      <th>Hành động</th>
                      <th>Mô tả</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activities.map(log => (
                      <tr key={log.log_id}>
                        <td>{new Date(log.created_at).toLocaleString()}</td>
                        <td>{log.full_name} ({log.username})</td>
                        <td><span className="badge bg-info">{log.action}</span></td>
                        <td>{log.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {activities.length === 0 && <div className="text-center p-3">Không có hoạt động nào gần đây.</div>}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default WebsocketSessionPage;