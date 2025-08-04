const db = require('../config/db');

// Thống kê số lượng ticket theo trạng thái
exports.ticketCountByStatus = async (req, res) => {
  try {
    const sql = `
      SELECT ts.status_name, COUNT(*) as count
      FROM tickets t
      JOIN ticket_statuses ts ON t.status_id = ts.status_id
      GROUP BY t.status_id
    `;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (error) {
    console.error('Lỗi thống kê:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.getTicketStatusReport = async (req, res) => {
  try {
    const { range } = req.query; // vd: '30d', 'prev_30d'
    let start, end;

    if (range === '7d') {
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 6);
    } else if (range === 'prev_7d') {
      end = new Date();
      end.setDate(end.getDate() - 7);
      start = new Date();
      start.setDate(end.getDate() - 6);
    } else if (range === '30d') {
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 29);
    } else if (range === 'prev_30d') {
      end = new Date();
      end.setDate(end.getDate() - 30);
      start = new Date();
      start.setDate(end.getDate() - 29);
    } else {
      // mặc định 30 ngày gần nhất
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 29);
    }

    // Format ngày cho MySQL
    const startStr = start.toISOString().slice(0, 10) + ' 00:00:00';
    const endStr = end.toISOString().slice(0, 10) + ' 23:59:59';

    const sql = `
      SELECT ts.status_name, ts.color_code, COUNT(*) AS count
      FROM tickets t
      JOIN ticket_statuses ts ON t.status_id = ts.status_id
      WHERE t.created_at BETWEEN ? AND ?
      GROUP BY ts.status_name, ts.color_code
    `;
    const [rows] = await db.query(sql, [startStr, endStr]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.getTicketTrend = async (req, res) => {
  try {
    const { range } = req.query;
    let start, end, days;

    if (range === '7d') {
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 6);
      days = 7;
    } else if (range === '30d') {
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 29);
      days = 30;
    } else if (range === '90d') {
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 89);
      days = 90;
    } else if (range === '1y') {
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 364);
      days = 365;
    } else {
      end = new Date();
      start = new Date();
      start.setDate(end.getDate() - 29);
      days = 30;
    }

    const startStr = start.toISOString().slice(0, 10) + ' 00:00:00';
    const endStr = end.toISOString().slice(0, 10) + ' 23:59:59';

    // Tạo mảng ngày
    const dates = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dates.push(d.toISOString().slice(0, 10));
    }

    // Truy vấn số lượng ticket theo ngày và trạng thái
    const sql = `
      SELECT 
        DATE(t.created_at) as date,
        ts.status_name,
        COUNT(*) as count
      FROM tickets t
      JOIN ticket_statuses ts ON t.status_id = ts.status_id
      WHERE t.created_at BETWEEN ? AND ?
      GROUP BY DATE(t.created_at), ts.status_name
      ORDER BY DATE(t.created_at), ts.status_name
    `;
    const [rows] = await db.query(sql, [startStr, endStr]);

    // Chuẩn hóa dữ liệu cho frontend
    const trendData = {};
    dates.forEach(date => {
      trendData[date] = {};
    });
    rows.forEach(row => {
      if (trendData[row.date]) {
        trendData[row.date][row.status_name] = row.count;
      }
    });

    // Trả về dạng [{date, status_name, count}]
    const result = [];
    dates.forEach(date => {
      Object.keys(trendData[date]).forEach(status => {
        result.push({ date, status_name: status, count: trendData[date][status] });
      });
    });

    res.json(result);
  } catch (error) {
    console.error('Lỗi getTicketTrend:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.getRecentActivities = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT l.*, u.full_name, u.username
      FROM activity_logs l
      JOIN users u ON l.user_id = u.user_id
      ORDER BY l.created_at DESC
      LIMIT 20
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};