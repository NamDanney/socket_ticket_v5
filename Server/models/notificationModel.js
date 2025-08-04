const db = require('../config/db');

const Notification = {
  create: async (notification) => {
    const { user_id, ticket_id, type, title, message } = notification;
    const sql = 'INSERT INTO notifications (user_id, ticket_id, type, title, message) VALUES (?, ?, ?, ?, ?)';
    const [result] = await db.query(sql, [user_id, ticket_id, type, title, message]);
    return result.insertId;
  },
  
  getById: async (notificationId) => {
    const sql = 'SELECT * FROM notifications WHERE notification_id = ?';
    const [rows] = await db.query(sql, [notificationId]);
    return rows[0];
  }
};

module.exports = Notification;