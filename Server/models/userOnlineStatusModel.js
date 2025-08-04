const db = require('../config/db');

const UserOnlineStatus = {
  // Cập nhật trạng thái online của user
  setOnline: async (userId, socketId) => {
    const sql = `
      INSERT INTO user_online_status (user_id, is_online, socket_id, last_seen)
      VALUES (?, TRUE, ?, NOW())
      ON DUPLICATE KEY UPDATE
        is_online = TRUE,
        socket_id = VALUES(socket_id),
        last_seen = NOW(),
        updated_at = NOW()
    `;
    await db.query(sql, [userId, socketId]);
  },

  // Cập nhật trạng thái offline của user
  setOffline: async (userId) => {
    const sql = `
      UPDATE user_online_status 
      SET is_online = FALSE, socket_id = NULL, last_seen = NOW(), updated_at = NOW()
      WHERE user_id = ?
    `;
    await db.query(sql, [userId]);
  },

  // Cập nhật trạng thái offline bằng socket_id (khi disconnect)
  setOfflineBySocketId: async (socketId) => {
    const sql = `
      UPDATE user_online_status 
      SET is_online = FALSE, socket_id = NULL, last_seen = NOW(), updated_at = NOW()
      WHERE socket_id = ?
    `;
    await db.query(sql, [socketId]);
  },

  // Lấy trạng thái online của một user
  getStatus: async (userId) => {
    const sql = `
      SELECT user_id, is_online, last_seen, socket_id
      FROM user_online_status
      WHERE user_id = ?
    `;
    const [rows] = await db.query(sql, [userId]);
    return rows[0] || { user_id: userId, is_online: false, last_seen: null };
  },

  // Lấy trạng thái online của nhiều users
  getMultipleStatus: async (userIds) => {
    if (!userIds || userIds.length === 0) return [];
    
    const placeholders = userIds.map(() => '?').join(',');
    const sql = `
      SELECT user_id, is_online, last_seen, socket_id
      FROM user_online_status
      WHERE user_id IN (${placeholders})
    `;
    const [rows] = await db.query(sql, userIds);
    
    // Đảm bảo trả về status cho tất cả userIds, kể cả những user chưa có record
    const statusMap = {};
    rows.forEach(row => {
      statusMap[row.user_id] = row;
    });
    
    return userIds.map(userId => 
      statusMap[userId] || { user_id: userId, is_online: false, last_seen: null }
    );
  },

  // Lấy tất cả users đang online
  getAllOnlineUsers: async () => {
    const sql = `
      SELECT uos.user_id, uos.last_seen, uos.socket_id, u.full_name, u.email, u.role
      FROM user_online_status uos
      JOIN users u ON uos.user_id = u.user_id
      WHERE uos.is_online = TRUE
      ORDER BY uos.last_seen DESC
    `;
    const [rows] = await db.query(sql);
    return rows;
  },

  // Cleanup - đặt offline các users không hoạt động quá lâu
  cleanupInactiveUsers: async (timeoutMinutes = 30) => {
    const sql = `
      UPDATE user_online_status 
      SET is_online = FALSE, socket_id = NULL, updated_at = NOW()
      WHERE is_online = TRUE 
        AND last_seen < DATE_SUB(NOW(), INTERVAL ? MINUTE)
    `;
    const [result] = await db.query(sql, [timeoutMinutes]);
    return result.affectedRows;
  }
};

module.exports = UserOnlineStatus;