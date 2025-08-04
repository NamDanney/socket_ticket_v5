const db = require('../config/db');

const User = {
  create: async (newUser) => {
    const { username, email, password_hash, full_name } = newUser;
    const sql = 'INSERT INTO users (username, email, password_hash, full_name) VALUES (?, ?, ?, ?)';
    const [result] = await db.query(sql, [username, email, password_hash, full_name]);
    return result.insertId;
  },

  findByEmail: async (email) => {
    const sql = 'SELECT * FROM users WHERE email = ?';
    const [rows] = await db.query(sql, [email]);
    return rows[0];
  },

  findByUsername: async (username) => {
    const sql = 'SELECT * FROM users WHERE username = ?';
    const [rows] = await db.query(sql, [username]);
    return rows[0];
  },

  findById: async (id) => {
    const sql = 'SELECT * FROM users WHERE user_id = ?';
    const [rows] = await db.query(sql, [id]);
    return rows[0];
  }
};

module.exports = User;