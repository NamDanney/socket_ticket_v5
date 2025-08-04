const db = require('../config/db');

const Ticket = {
  // // Lấy tất cả ticket với thông tin cơ bản
  // getAll: async (user) => {
  //   let sql = `
  //     SELECT 
  //       t.ticket_id, 
  //       t.ticket_number, 
  //       t.subject, 
  //       t.priority, 
  //       ts.status_name,
  //       ts.color_code,
  //       t.created_at
  //     FROM tickets t
  //     JOIN ticket_statuses ts ON t.status_id = ts.status_id
  //   `;
  //   const params = [];

  //   // Nếu là Customer, chỉ lấy ticket của họ
  //   if (user.role === 'Customer') {
  //     sql += `
  //       JOIN customers c ON t.customer_id = c.customer_id
  //       WHERE c.user_id = ?
  //     `;
  //     params.push(user.id);
  //   }

  //   sql += ' ORDER BY t.created_at DESC';
    
  //   const [rows] = await db.query(sql, params);
  //   return rows;
  // },


  // Học update get All
   // Lấy tất cả ticket với thông tin đầy đủ cho admin/manager
  getAll: async (user) => {
    let sql = `
      SELECT 
        t.ticket_id, 
        t.ticket_number, 
        t.subject, 
        t.priority, 
        ts.status_name,
        ts.color_code,
        t.status_id,
        t.created_at,
        cust_user.full_name AS customer_name,
        cust_user.email AS customer_email,
        tech_user.full_name AS technician_name,
        tech_user.email AS technician_email,
        tech_info.user_id AS technician_user_id
      FROM tickets t
      JOIN ticket_statuses ts ON t.status_id = ts.status_id
      JOIN customers cust_info ON t.customer_id = cust_info.customer_id
      JOIN users cust_user ON cust_info.user_id = cust_user.user_id
      LEFT JOIN technicians tech_info ON t.assigned_technician_id = tech_info.technician_id
      LEFT JOIN users tech_user ON tech_info.user_id = tech_user.user_id
    `;
    const params = [];

    // Nếu là Customer, chỉ lấy ticket của họ
    if (user.role === 'Customer') {
      sql += `
        WHERE cust_info.user_id = ?
      `;
      params.push(user.id);
    } else if (user.role === 'Technician') {
      // Nếu là Technician, chỉ lấy ticket được gán cho họ
      sql += `
        WHERE tech_info.user_id = ?
      `;
      params.push(user.id);
    }

    sql += ' ORDER BY t.created_at DESC';
    
    const [rows] = await db.query(sql, params);
    return rows;
  },

  // Lấy chi tiết một ticket bằng ID
  getById: async (ticketId) => {
    const sql = `
      SELECT 
        t.*, 
        c.category_name,
        ts.status_name,
        ts.color_code,
        cust_user.full_name as customer_name,
        cust_user.email as customer_email,
        cust_user.user_id as customer_user_id,
        cust_user.avatar_url as customer_avatar,
        tech_user.full_name as technician_name,
        tech_user.avatar_url as technician_avatar,
        tech_info.user_id as technician_user_id
      FROM tickets t
      JOIN categories c ON t.category_id = c.category_id
      JOIN ticket_statuses ts ON t.status_id = ts.status_id
      JOIN customers cust_info ON t.customer_id = cust_info.customer_id
      JOIN users cust_user ON cust_info.user_id = cust_user.user_id
      LEFT JOIN technicians tech_info ON t.assigned_technician_id = tech_info.technician_id
      LEFT JOIN users tech_user ON tech_info.user_id = tech_user.user_id
      WHERE t.ticket_id = ?
    `;
    const [rows] = await db.query(sql, [ticketId]);
    return rows[0];
  },

  // Tạo một ticket mới
  create: async (newTicket) => {
    const { ticket_number, customer_id, category_id, priority, subject, description, status_id } = newTicket;
    const sql = `
      INSERT INTO tickets 
        (ticket_number, customer_id, category_id, priority, subject, description, status_id) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(sql, [ticket_number, customer_id, category_id, priority, subject, description, status_id]);
    return result.insertId;
  },

  // Cập nhật trạng thái của một ticket
  updateStatus: async (ticketId, statusId) => {
    const sql = 'UPDATE tickets SET status_id = ? WHERE ticket_id = ?';
    const [result] = await db.query(sql, [statusId, ticketId]);
    return result.affectedRows;
  },

  // Lấy thông tin của một ticket để hiển thị trên dashboard
  getDashboardDetailsById: async (ticketId) => {
    const sql = `
      SELECT 
        t.ticket_id, 
        t.ticket_number, 
        t.subject, 
        t.priority, 
        ts.status_name,
        ts.color_code,
        t.status_id, 
        t.created_at
      FROM tickets t
      JOIN ticket_statuses ts ON t.status_id = ts.status_id
      WHERE t.ticket_id = ?
    `;
    const [rows] = await db.query(sql, [ticketId]);
    return rows[0];
  },

  // Lấy tất cả tickets mà user có liên quan (customer hoặc technician)
  getTicketsByUserId: async (userId) => {
    const sql = `
      SELECT DISTINCT t.ticket_id as id, t.ticket_number, t.subject
      FROM tickets t
      LEFT JOIN customers c ON t.customer_id = c.customer_id
      LEFT JOIN technicians tech ON t.assigned_technician_id = tech.technician_id
      WHERE c.user_id = ? OR tech.user_id = ?
    `;
    const [rows] = await db.query(sql, [userId, userId]);
    return rows;
  }
};

module.exports = Ticket;