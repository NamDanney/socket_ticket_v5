const db = require('../config/db');

const WebsocketSession = {
  createOrUpdate: async ({ session_id, user_id, socket_id }) => {
    const sql = `
      INSERT INTO websocket_sessions (session_id, user_id, socket_id)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE socket_id = VALUES(socket_id), connected_at = NOW(), is_active = TRUE
    `;
    await db.query(sql, [session_id, user_id, socket_id]);
  },

  updateActivity: async (session_id) => {
    await db.query('UPDATE websocket_sessions SET last_activity = NOW() WHERE session_id = ?', [session_id]);
  },

  deactivate: async (session_id) => {
    await db.query('UPDATE websocket_sessions SET is_active = FALSE WHERE session_id = ?', [session_id]);
  },

  getByUserId: async (user_id) => {
    const [rows] = await db.query('SELECT * FROM websocket_sessions WHERE user_id = ? AND is_active = TRUE', [user_id]);
    return rows;
  },

  getAllActive: async () => {
    const sql = `
      SELECT ws.*, u.full_name, u.email
      FROM websocket_sessions ws
      JOIN users u ON ws.user_id = u.user_id
      WHERE ws.is_active = TRUE
      ORDER BY ws.connected_at DESC
    `;
    const [rows] = await db.query(sql);
    return rows;
  },

  forceLogoutSessions: async (sessions, io) => {
    for (const sess of sessions) {
      if (io) {
        io.to(sess.socket_id).emit('force_logout');
      }
      await WebsocketSession.deactivate(sess.session_id);
    }
  }
};

module.exports = WebsocketSession;