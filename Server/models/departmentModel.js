const db = require('../config/db');

const Department = {
  getAll: async () => {
    const sql = `
      SELECT d.*, u.full_name as manager_name
      FROM departments d
      LEFT JOIN users u ON d.manager_id = u.user_id
      ORDER BY d.department_id ASC
    `;
    const [rows] = await db.query(sql);
    return rows;
  },

  create: async ({ department_name, description, manager_id }) => {
    const sql = 'INSERT INTO departments (department_name, description, manager_id) VALUES (?, ?, ?)';
    const [result] = await db.query(sql, [department_name, description, manager_id || null]);
    return result.insertId;
  },

  update: async (id, { department_name, description, manager_id, is_active }) => {
    const sql = 'UPDATE departments SET department_name=?, description=?, manager_id=?, is_active=? WHERE department_id=?';
    await db.query(sql, [department_name, description, manager_id || null, is_active, id]);
  },

  delete: async (id) => {
    const sql = 'DELETE FROM departments WHERE department_id = ?';
    await db.query(sql, [id]);
  }
};

module.exports = Department;