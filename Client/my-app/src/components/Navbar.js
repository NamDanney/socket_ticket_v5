import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import SocketContext from '../context/SocketContext';
import notificationService from '../api/notificationService';
import '../styles/Navbar.css'; 

const Navbar = () => {
  const { isAuthenticated, user, token, logout } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  // Yêu cầu quyền thông báo browser
  useEffect(() => {
    if (isAuthenticated && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const res = await notificationService.getRecentNotifications(token, 20);
        setNotifications(res.data);
        setUnreadCount(res.data.filter(n => !n.is_read).length);
      } catch (error) {
        console.error("Không thể tải thông báo:", error);
      }
    };
    fetchInitialData();
  }, [token, user]);

  useEffect(() => {
    if (socket && user) {
      // Đăng ký phòng socket cho user hiện tại
      socket.emit('join_user_room', `user_${user.user_id}`);

      // Lắng nghe sự kiện thông báo mới
      const handleNewNotification = (newNotification) => {
        setNotifications(prev => [newNotification, ...prev]);
        setUnreadCount(prev => prev + 1);
        // Hiển thị thông báo browser nếu được phép
        if (Notification.permission === 'granted') {
          new Notification(newNotification.title, {
            body: newNotification.message,
            icon: '/favicon.ico'
          });
        }
      };
      socket.on('new_notification', handleNewNotification);

      return () => {
        socket.off('new_notification', handleNewNotification);
      };
    }
  }, [socket, user]);

  const handleBellClick = async () => {
    if (unreadCount > 0) {
      try {
        await notificationService.markAllAsRead(token);
        setUnreadCount(0);
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      } catch (error) {
        console.error("Lỗi khi đánh dấu đã đọc:", error);
      }
    }
  };

  const handleDeleteNotification = async (e, notificationId) => {
    e.stopPropagation();
    try {
      await notificationService.deleteNotification(notificationId, token);
      setNotifications(prev => prev.filter(n => n.notification_id !== notificationId));
    } catch (error) {
      console.error("Lỗi khi xóa thông báo:", error);
    }
  };

  const handleDeleteAllNotifications = async () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa tất cả thông báo không?')) {
      try {
        await notificationService.deleteAllNotifications(token);
        setNotifications([]);
        setUnreadCount(0);
      } catch (error) {
        console.error("Lỗi khi xóa tất cả thông báo:", error);
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getAvatarInitial = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="sticky-top p-3" style={{ backgroundColor: '#fff' }}>
      <nav className="navbar navbar-expand-lg navbar-dark navbar-custom">
        <div className="container-fluid">
          <Link className="navbar-brand fw-bold" to="/">
            <i className="bi bi-shield-check me-2"></i>
            Hệ Thống Hỗ Trợ
          </Link>

          <div className="d-flex align-items-center ms-auto">
            <div className="nav-item dropdown me-3">
              <button className="nav-link notification-bell btn" id="notificationDropdown" data-bs-toggle="dropdown" aria-expanded="false" onClick={handleBellClick}>
                <i className={`bi ${unreadCount > 0 ? 'bi-bell-fill' : 'bi-bell'}`}></i>
                {unreadCount > 0 && (
                  <span className="notification-badge"></span>
                )}
              </button>
              <div ref={dropdownRef} className="dropdown-menu dropdown-menu-end shadow border-0 notification-dropdown" aria-labelledby="notificationDropdown">
                <div className="dropdown-header d-flex justify-content-between align-items-center">
                  <span className="fw-bold">Thông báo</span>
                  {notifications.length > 0 && (
                    <button className="btn btn-link btn-sm text-danger p-0" onClick={handleDeleteAllNotifications}>Xóa tất cả</button>
                  )}
                </div>
                <div className="notification-list">
                  {notifications.length > 0 ? (
                    notifications.map(noti => (
                      <div key={noti.notification_id} className={`notification-item ${noti.is_read ? 'read' : ''}`}>
                        <Link to={`/ticket/${noti.ticket_id}`} className="notification-link">
                          <div className="fw-bold">{noti.title}</div>
                          <small className="text-muted">{noti.message}</small>
                        </Link>
                        <button title="Xóa thông báo" className="btn btn-sm btn-close-notification" onClick={(e) => handleDeleteNotification(e, noti.notification_id)}></button>
                      </div>
                    ))
                  ) : (
                    <div className="dropdown-item text-center text-muted">Không có thông báo mới.</div>
                  )}
                </div>
                <div className="dropdown-footer">
                  <Link to="/notifications" className="btn btn-primary w-100">Xem tất cả thông báo</Link>
                </div>
              </div>
            </div>

            <div className="nav-item dropdown">
              <button className="nav-link dropdown-toggle d-flex align-items-center btn no-caret" id="navbarDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                <div className="user-avatar me-2" style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-color)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '1.1rem',
                  border: '2px solid rgba(255, 255, 255, 0.5)',
                  overflow: 'hidden'
                }}>
                  {user?.avatar_url ? (
                    <img src={`http://localhost:5001/${user.avatar_url}`} alt={user.full_name} className="user-avatar-img" style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%'}} />
                  ) : (
                    <span style={{color: 'white', fontWeight: 'bold'}}>{getAvatarInitial(user?.full_name)}</span>
                  )}
                </div>
                <span className="d-none d-md-inline text-white">{user?.full_name}</span>
              </button>
              <ul className="dropdown-menu dropdown-menu-end shadow border-0" aria-labelledby="navbarDropdown">
                {(user?.role === 'Admin' || user?.role === 'Manager') && (
                  <li><Link className="dropdown-item" to="/admin/dashboard"><i className="bi bi-speedometer2 me-2"></i>Quản trị Admin</Link></li>
                )}
                <li><Link className="dropdown-item" to="/profile"><i className="bi bi-person-circle me-2"></i>Hồ sơ</Link></li>
                <li><Link className="dropdown-item" to="/faq"><i className="bi bi-question-circle me-2"></i>FAQ</Link></li>
                <li><hr className="dropdown-divider" /></li>
                <li><button className="dropdown-item" onClick={handleLogout}><i className="bi bi-box-arrow-right me-2"></i>Đăng xuất</button></li>
              </ul>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;