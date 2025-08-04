import React, { useContext } from 'react'; // Bỏ useEffect không cần thiết
import { Navigate, Outlet } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const AdminRoute = () => {
  const { isAuthenticated, isLoading, user } = useContext(AuthContext); // Bỏ socket vì không dùng ở đây

  // Xóa bỏ hoàn toàn useEffect gọi socket thừa thãi ở đây

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Đang tải...</span>
        </div>
      </div>
    );
  }

  // Kiểm tra xem user đã đăng nhập chưa
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Kiểm tra xem user có quyền admin không
  if (!user || (user.role !== 'Admin' && user.role !== 'Manager')) {
    console.log('Access denied for user:', user?.full_name, 'Role:', user?.role);
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;