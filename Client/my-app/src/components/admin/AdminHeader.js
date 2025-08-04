import React from 'react';

const AdminHeader = ({ user }) => (
  <header className="navbar navbar-expand-lg navbar-light bg-white shadow-sm px-3 px-md-4" style={{ minHeight: 64 }}>
    <div className="container-fluid">
      <span className="navbar-brand fw-bold text-primary" style={{ fontSize: '1.2rem' }}>
        Hệ thống quản lý hỗ trợ kỹ thuật
      </span>
      {/* <div className="d-flex align-items-center ms-auto">
        <span className="me-2 text-secondary" style={{ fontSize: '1rem' }}>
          Xin chào, {user?.full_name}
        </span>
        <span className="badge bg-info text-dark">{user?.role}</span>
      </div> */}
    </div>
  </header>
);

export default AdminHeader;