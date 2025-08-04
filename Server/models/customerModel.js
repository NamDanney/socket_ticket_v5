const db = require('../config/db');

const Customer = {
  getAll: async () => {
    const sql = `
      SELECT c.*, u.full_name, u.email, u.username, u.phone
      FROM customers c
      JOIN users u ON c.user_id = u.user_id
      ORDER BY c.customer_id ASC
    `;
    const [rows] = await db.query(sql);
    return rows;
  },

  getById: async (id) => {
    const sql = `
      SELECT c.*, u.full_name, u.email, u.username, u.phone
      FROM customers c
      JOIN users u ON c.user_id = u.user_id
      WHERE c.customer_id = ?
    `;
    const [rows] = await db.query(sql, [id]);
    return rows[0];
  },

  create: async (customer) => {
    const { user_id, company_name, contact_person, address, subscription_type, priority_level } = customer;
    const sql = `
      INSERT INTO customers (user_id, company_name, contact_person, address, subscription_type, priority_level)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(sql, [user_id, company_name, contact_person, address, subscription_type, priority_level]);
    return result.insertId;
  },

  update: async (id, customer) => {
    const { company_name, contact_person, address, subscription_type, priority_level } = customer;
    const sql = `
      UPDATE customers
      SET company_name=?, contact_person=?, address=?, subscription_type=?, priority_level=?
      WHERE customer_id=?
    `;
    await db.query(sql, [company_name, contact_person, address, subscription_type, priority_level, id]);
  },

  delete: async (id) => {
    await db.query('DELETE FROM customers WHERE customer_id = ?', [id]);
  }
};

module.exports = Customer;