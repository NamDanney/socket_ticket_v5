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
  { to: '/admin/sla-policy', icon: 'bi-exclamation-circle', label: 'Quản lý mức độ ưu tiên' },
  { to: '/admin/faq', icon: 'bi-question-circle', label: 'Quản lý FAQ' },
  { to: '/admin/websocket-sessions', icon: 'bi-plug', label: 'Quản lý phiên' },
];

const AdminSidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(
    JSON.parse(localStorage.getItem('sidebarCollapsed')) || false
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', JSON.stringify(isCollapsed));
  }, [isCollapsed]);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  // Nút hamburger cho mobile
  useEffect(() => {
    const closeSidebarOnResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener('resize', closeSidebarOnResize);
    return () => window.removeEventListener('resize', closeSidebarOnResize);
  }, []);

  return (
    <>
      {/* Hamburger button for mobile */}
      <button
        className="admin-sidebar-mobile-btn d-md-none"
        onClick={() => setMobileOpen(true)}
        aria-label="Mở menu admin"
      >
        <i className="bi bi-list"></i>
      </button>

      {/* Sidebar for desktop */}
      <div className={`admin-sidebar d-none d-md-flex ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <span className="sidebar-title">Admin Panel</span>
          </div>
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

      {/* Sidebar overlay for mobile */}
      {mobileOpen && (
        <div className="admin-sidebar-overlay d-md-none" onClick={() => setMobileOpen(false)}>
          <div className="admin-sidebar mobile" onClick={e => e.stopPropagation()}>
            <div className="sidebar-header">
              <span className="sidebar-title">Admin Panel</span>
              <button className="sidebar-toggle-btn" onClick={() => setMobileOpen(false)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>
            <nav className="sidebar-nav">
              {menuItems.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="sidebar-link"
                  onClick={() => setMobileOpen(false)}
                >
                  <i className={`link-icon ${item.icon}`}></i>
                  <span className="link-text">{item.label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="sidebar-footer">
              <Link to="/" className="sidebar-link" onClick={() => setMobileOpen(false)}>
                <i className="link-icon bi bi-box-arrow-left"></i>
                <span className="link-text">Về trang chủ</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;