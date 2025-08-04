import React from 'react';

const UserTable = ({ users, onToggleActive }) => (
  <table className="table table-striped">
    <thead>
      <tr>
        <th>ID</th>
        <th>Tên đăng nhập</th>
        <th>Họ tên</th>
        <th>Vai trò</th>
        <th>Trạng thái</th>
        <th>Kích hoạt</th>
      </tr>
    </thead>
    <tbody>
      {users.map(u => (
        <tr key={u.user_id}>
          <td>{u.user_id}</td>
          <td>{u.username}</td>
          <td>{u.full_name}</td>
          <td>
            <span className="badge bg-primary">{u.role_name || 'Chưa có'}</span>
          </td>
          <td>
            {u.is_active ? (
              <span className="badge bg-success">Hoạt động</span>
            ) : (
              <span className="badge bg-secondary">Ngừng</span>
            )}
          </td>
          <td>
            <button
              className={`btn btn-sm ${u.is_active ? 'btn-danger' : 'btn-success'}`}
              onClick={() => onToggleActive(u.user_id, !u.is_active)}
            >
              {u.is_active ? 'Khóa' : 'Kích hoạt'}
            </button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

export default UserTable;