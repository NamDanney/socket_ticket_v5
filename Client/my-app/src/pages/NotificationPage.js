import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import notificationService from '../api/notificationService';
import '../styles/NotificationPage.css';

const NotificationPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useContext(AuthContext);

  useEffect(() => {
    const fetchNotifications = async () => {
      if (token) {
        try {
          setLoading(true);
          // Lấy tất cả thông báo, không chỉ những cái chưa đọc
          const res = await notificationService.getAllNotifications(token);
          setNotifications(res.data);
        } catch (err) {
          setError('Không thể tải thông báo.');
        } finally {
          setLoading(false);
        }
      }
    };
    fetchNotifications();
  }, [token]);

  const handleDelete = async (notificationId) => {
    const originalNotifications = [...notifications];
    setNotifications(prev => prev.filter(n => n.notification_id !== notificationId));
    try {
      await notificationService.deleteNotification(notificationId, token);
    } catch (err) {
      setError('Lỗi khi xóa thông báo. Vui lòng thử lại.');
      setNotifications(originalNotifications);
    }
  };

  const handleDeleteAll = async () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa tất cả thông báo không?')) {
      try {
        await notificationService.deleteAllNotifications(token);
        setNotifications([]);
      } catch (err) {
        setError('Lỗi khi xóa tất cả thông báo.');
      }
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Đang tải...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="notification-page-container">
      <div className="container py-5">
        <div className="notification-header">
          <h1><i className="bi bi-bell-fill me-3"></i>Tất cả thông báo</h1>
          {notifications.length > 0 && (
            <button className="btn btn-outline-danger" onClick={handleDeleteAll}>
              <i className="bi bi-trash me-2"></i>Xóa tất cả
            </button>
          )}
        </div>
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="notification-list-full">
          {notifications.length > 0 ? (
            notifications.map(noti => (
              <div key={noti.notification_id} className={`notification-item-full ${noti.is_read ? 'read' : ''}`}>
                <div className="notification-icon">
                  <i className="bi bi-info-circle-fill"></i>
                </div>
                <div className="notification-content-full">
                  <Link to={`/ticket/${noti.ticket_id}`} className="notification-link-full">
                    <div className="notification-title-full">{noti.title}</div>
                    <p className="notification-message-full">{noti.message}</p>
                  </Link>
                  <small className="notification-time-full">{new Date(noti.created_at).toLocaleString('vi-VN')}</small>
                </div>
                <div className="notification-actions-full">
                  <button
                    className="btn btn-sm btn-icon"
                    title="Xóa thông báo"
                    onClick={() => handleDelete(noti.notification_id)}
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-notifications">
              <i className="bi bi-check2-circle"></i>
              <h4>Tuyệt vời!</h4>
              <p>Bạn không có thông báo nào.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationPage;