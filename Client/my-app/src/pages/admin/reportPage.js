import React, { useEffect, useState, useContext } from 'react';
import AuthContext from '../../context/AuthContext';
import axios from 'axios';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';

const API_URL = 'http://localhost:5001/api/reports/ticket-status';

const ReportPage = () => {
  const { token, user } = useContext(AuthContext);
  const [data, setData] = useState([]);

  useEffect(() => {
    if (token) {
      axios.get(API_URL, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setData(res.data));
    }
  }, [token]);

  return (
    <div className="d-flex" style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      <AdminSidebar user={user} />
      <div className="flex-grow-1">
        <AdminHeader user={user} />
        <main className="container-fluid py-4">
          <div className="card shadow mb-4">
            <div className="card-header bg-info text-white">
              <h4 className="mb-0">Báo cáo số lượng ticket theo trạng thái</h4>
            </div>
            <div className="card-body">
              <table className="table table-bordered table-hover" style={{ maxWidth: 500 }}>
                <thead className="table-light">
                  <tr>
                    <th>Trạng thái</th>
                    <th>Số lượng</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map(row => (
                    <tr key={row.status_name}>
                      <td>{row.status_name}</td>
                      <td><span className="badge bg-success">{row.count}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ReportPage;