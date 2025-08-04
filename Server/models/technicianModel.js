const db = require('../config/db');

const Technician = {
  getAll: async () => {
    const sql = `
      SELECT t.technician_id, t.user_id, t.department_id, t.skill_level, t.specialization, t.max_concurrent_tickets, t.is_available, t.shift_start, t.shift_end, t.created_at,
             u.full_name, u.email, d.department_name
      FROM technicians t
      LEFT JOIN users u ON t.user_id = u.user_id
      LEFT JOIN departments d ON t.department_id = d.department_id
      ORDER BY t.technician_id ASC
    `;
    const [rows] = await db.query(sql);
    return rows;
  },

  create: async ({ user_id, department_id, skill_level = 'junior', specialization = null, max_concurrent_tickets = 5, is_available = true, shift_start = null, shift_end = null }) => {
    const sql = `
      INSERT INTO technicians 
        (user_id, department_id, skill_level, specialization, max_concurrent_tickets, is_available, shift_start, shift_end)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(sql, [
      user_id,
      department_id,
      skill_level,
      specialization,
      max_concurrent_tickets,
      is_available,
      shift_start,
      shift_end
    ]);
    return result.insertId;
  },

  update: async (id, { department_id, skill_level, specialization, max_concurrent_tickets, is_available, shift_start, shift_end }) => {
    const sql = `
      UPDATE technicians 
      SET department_id=?, skill_level=?, specialization=?, max_concurrent_tickets=?, is_available=?, shift_start=?, shift_end=?
      WHERE technician_id=?
    `;
    await db.query(sql, [
      department_id,
      skill_level,
      specialization,
      max_concurrent_tickets,
      is_available,
      shift_start,
      shift_end,
      id
    ]);
  },

  delete: async (id) => {
    const sql = 'DELETE FROM technicians WHERE technician_id = ?';
    await db.query(sql, [id]);
  }
};

module.exports = Technician;