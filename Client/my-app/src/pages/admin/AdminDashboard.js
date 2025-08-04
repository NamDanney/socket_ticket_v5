import React, { useEffect, useState, useContext } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { BarChart, Bar, PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, XAxis, YAxis } from 'recharts';
import '../../styles/AdminPages.css';
import SocketContext from '../../context/SocketContext';

const API_REPORT = 'http://localhost:5001/api/reports/ticket-status';
const API_USERS = 'http://localhost:5001/api/users';
const API_TECHNICIANS = 'http://localhost:5001/api/technicians';
const API_CUSTOMERS = 'http://localhost:5001/api/customers';
const API_CATEGORY_STATS = 'http://localhost:5001/api/categories/stats/ticket-count';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28EFF', '#FF6699'];

const AdminDashboard = () => {
  const { token, user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const [report, setReport] = useState([]);
  const [users, setUsers] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      setLoading(true);
      Promise.all([
        axios.get(API_REPORT, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(API_USERS, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(API_TECHNICIANS, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(API_CUSTOMERS, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(API_CATEGORY_STATS, { headers: { Authorization: `Bearer ${token}` } }),
      ]).then(([reportRes, usersRes, techRes, custRes, catStatRes]) => {
        setReport(reportRes.data);
        setUsers(usersRes.data);
        setTechnicians(techRes.data);
        setCustomers(custRes.data);
        setCategoryStats(catStatRes.data);
        setLoading(false);
      }).catch(error => {
        setLoading(false);
      });
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      axios.get('http://localhost:5001/api/reports/recent-activities', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setActivities(res.data));
    }
  }, [token]);

  useEffect(() => {
    if (socket) {
      const handleActivityLogUpdated = () => {
        axios.get('http://localhost:5001/api/reports/recent-activities', { headers: { Authorization: `Bearer ${token}` } })
          .then(res => setActivities(res.data));
      };
      socket.on('activity_log_updated', handleActivityLogUpdated);
      return () => socket.off('activity_log_updated', handleActivityLogUpdated);
    }
  }, [socket, token]);

  const totalTickets = report.reduce((sum, r) => sum + Number(r.count), 0);
  const totalUsers = users.length;
  const totalTechnicians = technicians.length;
  const totalCustomers = customers.length;

  // Chuẩn bị dữ liệu cho PieChart trạng thái ticket
  const pieData = report.map((r, idx) => ({
    name: r.status_name,
    value: Number(r.count),
    color: COLORS[idx % COLORS.length]
  }));

  // Chuẩn bị dữ liệu cho BarChart tickets theo danh mục
  const barData = categoryStats.map((cat, idx) => ({
    name: cat.category_name,
    Tickets: cat.ticket_count,
    color: COLORS[idx % COLORS.length]
  }));

  // Chuẩn bị dữ liệu cho BarChart phân bố vai trò user
  const roleStats = users.reduce((acc, u) => {
    const role = u.role_name || 'Chưa có';
    acc[role] = (acc[role] || 0) + 1;
    return acc;
  }, {});
  const roleBarData = Object.entries(roleStats).map(([role, count], idx) => ({
    name: role,
    Users: count,
    color: COLORS[idx % COLORS.length]
  }));

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Đang tải...</span>
          </div>
          <p className="text-muted">Đang tải dữ liệu dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex" style={{ minHeight: '100vh', background: '#f4f7f6' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1 px-4 py-4">
        <h2 className="fw-bold mb-4" style={{ color: '#00695C' }}>Tổng Quan Hệ Thống</h2>
        <div className="row g-4 mb-4">
          <div className="col-md-3">
            <div className="card shadow-sm border-0 text-center py-4">
              <div className="fs-2 mb-2 text-primary"><i className="bi bi-ticket-perforated"></i></div>
              <div className="fw-bold fs-4">{totalTickets}</div>
              <div className="text-muted">Tổng Tickets</div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card shadow-sm border-0 text-center py-4">
              <div className="fs-2 mb-2 text-success"><i className="bi bi-person-gear"></i></div>
              <div className="fw-bold fs-4">{totalTechnicians}</div>
              <div className="text-muted">Kỹ thuật viên</div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card shadow-sm border-0 text-center py-4">
              <div className="fs-2 mb-2 text-info"><i className="bi bi-people"></i></div>
              <div className="fw-bold fs-4">{totalCustomers}</div>
              <div className="text-muted">Khách hàng</div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card shadow-sm border-0 text-center py-4">
              <div className="fs-2 mb-2 text-warning"><i className="bi bi-person"></i></div>
              <div className="fw-bold fs-4">{totalUsers}</div>
              <div className="text-muted">Người dùng</div>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm p-3">
              <h5 className="fw-semibold mb-3"><i className="bi bi-pie-chart me-2 text-primary"></i>Trạng thái Ticket</h5>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm p-3">
              <h5 className="fw-semibold mb-3"><i className="bi bi-bar-chart-line me-2 text-success"></i>Tickets theo danh mục</h5>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Tickets">
                    {barData.map((entry, index) => (
                      <Cell key={`cell-bar-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-12">
            <div className="card border-0 shadow-sm p-3">
              <h5 className="fw-semibold mb-3"><i className="bi bi-bar-chart me-2 text-warning"></i>Phân bố vai trò người dùng</h5>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={roleBarData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Users">
                    {roleBarData.map((entry, index) => (
                      <Cell key={`cell-role-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-12">
            <div className="card border-0 shadow-sm p-3">
              <h5 className="fw-semibold mb-3"><i className="bi bi-clock-history me-2 text-info"></i>Hoạt động gần đây</h5>
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Thời gian</th>
                      <th>Người dùng</th>
                      <th>Hành động</th>
                      <th>Mô tả</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activities.slice(0, 10).map(log => (
                      <tr key={log.log_id}>
                        <td>{new Date(log.created_at).toLocaleString()}</td>
                        <td>{log.full_name} ({log.username})</td>
                        <td><span className="badge bg-info">{log.action}</span></td>
                        <td>{log.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
