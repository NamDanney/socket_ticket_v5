const db = require('../config/db');

const Category = {
  getAll: async () => {
    const sql = `
      SELECT c.*, parent.category_name AS parent_name
      FROM categories c
      LEFT JOIN categories parent ON c.parent_id = parent.category_id
      ORDER BY c.category_id ASC
    `;
    const [rows] = await db.query(sql);
    return rows;
  },

  create: async ({ category_name, description, parent_id, is_active = true }) => {
    const sql = 'INSERT INTO categories (category_name, description, parent_id, is_active) VALUES (?, ?, ?, ?)';
    const [result] = await db.query(sql, [category_name, description, parent_id || null, is_active]);
    return result.insertId;
  },

  update: async (id, { category_name, description, parent_id, is_active }) => {
    const sql = 'UPDATE categories SET category_name=?, description=?, parent_id=?, is_active=? WHERE category_id=?';
    await db.query(sql, [category_name, description, parent_id || null, is_active, id]);
  },

  delete: async (id) => {
    // Xóa các category con trước (nếu có)
    await db.query('UPDATE categories SET parent_id = NULL WHERE parent_id = ?', [id]);
    await db.query('DELETE FROM categories WHERE category_id = ?', [id]);
  },

  // Thống kê số lượng ticket theo danh mục
  countTicketsByCategory: async () => {
    const sql = `
      SELECT c.category_id, c.category_name, COUNT(t.ticket_id) AS ticket_count
      FROM categories c
      LEFT JOIN tickets t ON c.category_id = t.category_id
      GROUP BY c.category_id, c.category_name
      ORDER BY c.category_name ASC
    `;
    const [rows] = await db.query(sql);
    return rows;
  }
};

module.exports = Category;