import React from 'react';
import { Link } from 'react-router-dom';

const UnauthorizedPage = () => {
  return (
    <div className="container-fluid d-flex align-items-center justify-content-center" style={{ minHeight: '80vh' }}>
      <div className="text-center">
        <div className="mb-4">
          <i className="bi bi-shield-exclamation text-danger" style={{ fontSize: '5rem' }}></i>
        </div>
        <h1 className="display-4 text-danger mb-3">Oh oh không ổn rồi</h1>
        <h2 className="mb-3">Truy cập bị từ chối</h2>
        <p className="lead mb-4 text-muted">
          Bạn không có quyền truy cập vào trang này.
        </p>
        <div className="d-flex gap-3 justify-content-center">
          <Link to="/" className="btn btn-primary">
            <i className="bi bi-house me-2"></i>
            Về trang chủ
          </Link>
        </div>
        <div className="mt-4">
          <small className="text-muted">
            Nếu bạn cho rằng đây là lỗi thì xin lỗi bạn không có quyền gì cả.
          </small>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;