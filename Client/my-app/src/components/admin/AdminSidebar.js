import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import '../../styles/AdminSidebar.css';

const menuItems = [
  { to: '/admin/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/admin/ticket', icon: 'bi-ticket-detailed', label: 'Quản lý ticket' },
  { to: '/admin/user', icon: 'bi-people', label: 'Quản lý người dùng' },
  { to: '/admin/customer', icon: 'bi-person-badge', label: 'Quản lý khách hàng' },
  { to: '/admin/technician', icon: 'bi-tools', label: 'Quản lý kỹ thuật viên' },
  { to: '/admin/department', icon: 'bi-building', label: 'Quản lý phòng ban' },
  { to: '/admin/category', icon: 'bi-list-ul', label: 'Quản lý danh mục' },
  { to: '/admin/faq', icon: 'bi-question-circle', label: 'Quản lý FAQ' },
  { to: '/admin/websocket-sessions', icon: 'bi-plug', label: 'Quản lý phiên' },
];

const AdminSidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(
    JSON.parse(localStorage.getItem('sidebarCollapsed')) || false
  );

  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', JSON.stringify(isCollapsed));
  }, [isCollapsed]);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div className={`admin-sidebar d-none d-md-flex ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        {/* SỬA: Bỏ icon, chỉ giữ lại title */}
        <div className="sidebar-brand">
          <span className="sidebar-title">Admin Panel</span>
        </div>
        
        {/* SỬA: Nút điều khiển luôn hiển thị */}
        <button className="sidebar-toggle-btn" onClick={toggleSidebar} title={isCollapsed ? 'Mở rộng' : 'Thu gọn'}>
          <i className={`bi ${isCollapsed ? 'bi-arrow-right-square' : 'bi-arrow-left-square'}`}></i>
        </button>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className="sidebar-link"
            title={isCollapsed ? item.label : ''}
          >
            <i className={`link-icon ${item.icon}`}></i>
            <span className="link-text">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <Link to="/" className="sidebar-link" title={isCollapsed ? 'Về trang chủ' : ''}>
          <i className="link-icon bi bi-box-arrow-left"></i>
          <span className="link-text">Về trang chủ</span>
        </Link>
      </div>
    </div>
  );
};

export default AdminSidebar;