import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ProfilePage from './pages/ProfilePage';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import UnauthorizedPage from './pages/UnauthorizedPage';
import DashboardPage from './pages/DashboardPage';
import CreateTicketPage from './pages/CreateTicketPage';
import TicketDetailPage from './pages/TicketDetailPage'; 
import UserManagementPage from './pages/admin/UserManagementPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import TicketManagementPage from './pages/admin/TicketManagementPage';
import DepartmentManagementPage from './pages/admin/DepartmentManagementPage';
import TechnicianManagementPage from './pages/admin/TechnicianManagementPage';
import CategoryManagementPage from './pages/admin/CategoryManagementPage';
import WebsocketSessionPage from './pages/admin/WebsocketSessionPage';
import CustomerManagementPage from './pages/admin/CustomerManagementPage';
import FaqManagementPage from './pages/admin/FaqManagementPage'; // Thêm dòng này
import FaqPage from './pages/FaqPage'; // Thêm dòng này
import NotificationPage from './pages/NotificationPage'; // <-- THÊM DÒNG NÀY
import SlaPolicyPage from './pages/admin/SlaPolicyPage';
import './styles/App.css';

// Component mới để quản lý layout
const AppLayout = () => {
  const location = useLocation();
  const hideLayoutOn = ['/login', '/register', '/forgot-password'];
  // Sửa: Không hiển thị layout chung cho các trang admin
  const shouldShowLayout = !hideLayoutOn.includes(location.pathname) ;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {shouldShowLayout && <Navbar />}
      <div className="App flex-grow-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Protected Routes */}
          <Route element={<PrivateRoute />}>
            <Route path="/" element={<DashboardPage />} /> {/* Sửa: Trang chính của người dùng */}
            <Route path="/create-ticket" element={<CreateTicketPage />} />
            <Route path="/ticket/:id" element={<TicketDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/notifications" element={<NotificationPage />} />
            <Route path="/faq" element={<FaqPage />} />
          </Route>

          {/* Admin Only Routes */}
          <Route element={<AdminRoute />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} /> {/* Sửa: Trang dashboard của Admin */}
            <Route path="/admin/ticket" element={<TicketManagementPage />} />
            <Route path="/admin/user" element={<UserManagementPage />} />
            <Route path="/admin/department" element={<DepartmentManagementPage />} />
            <Route path="/admin/technician" element={<TechnicianManagementPage />} />
            <Route path="/admin/category" element={<CategoryManagementPage />} />
            <Route path="/admin/websocket-sessions" element={<WebsocketSessionPage />} />
            <Route path="/admin/customer" element={<CustomerManagementPage />} />
            <Route path="/admin/faq" element={<FaqManagementPage />} /> {/* Thêm dòng này */}
            <Route path="/admin/sla-policy" element={<SlaPolicyPage />} /> 
          </Route>
        </Routes>
      </div>
      {shouldShowLayout && <Footer />}
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
