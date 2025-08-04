import React from 'react';

const TicketStatusTable = ({ report }) => (
  <table className="table table-bordered table-hover">
    <thead className="table-light">
      <tr>
        <th>Trạng thái</th>
        <th>Số lượng</th>
      </tr>
    </thead>
    <tbody>
      {report.map(row => (
        <tr key={row.status_name}>
          <td>{row.status_name}</td>
          <td><span className="badge bg-success">{row.count}</span></td>
        </tr>
      ))}
    </tbody>
  </table>
);

export default TicketStatusTable;