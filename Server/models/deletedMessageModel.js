const db = require('../config/db');

const DeletedMessage = {
  // Đánh dấu tin nhắn đã bị xóa bởi user
  markAsDeleted: async (commentId, deletedByUserId) => {
    const sql = `
      INSERT INTO deleted_messages (comment_id, deleted_by_user_id)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE deleted_at = NOW()
    `;
    await db.query(sql, [commentId, deletedByUserId]);
  },

  // Khôi phục tin nhắn đã xóa (undelete)
  unmarkAsDeleted: async (commentId, deletedByUserId) => {
    const sql = `
      DELETE FROM deleted_messages 
      WHERE comment_id = ? AND deleted_by_user_id = ?
    `;
    const [result] = await db.query(sql, [commentId, deletedByUserId]);
    return result.affectedRows > 0;
  },

  // Kiểm tra tin nhắn có bị xóa bởi user không
  isDeletedByUser: async (commentId, userId) => {
    const sql = `
      SELECT id FROM deleted_messages 
      WHERE comment_id = ? AND deleted_by_user_id = ?
    `;
    const [rows] = await db.query(sql, [commentId, userId]);
    return rows.length > 0;
  },

  // Lấy danh sách comment IDs đã bị xóa bởi user
  getDeletedCommentIds: async (userId, ticketId = null) => {
    let sql = `
      SELECT dm.comment_id 
      FROM deleted_messages dm
      JOIN ticket_comments tc ON dm.comment_id = tc.comment_id
      WHERE dm.deleted_by_user_id = ?
    `;
    const params = [userId];
    
    if (ticketId) {
      sql += ' AND tc.ticket_id = ?';
      params.push(ticketId);
    }
    
    const [rows] = await db.query(sql, params);
    return rows.map(row => row.comment_id);
  },

  // Lấy thống kê tin nhắn đã xóa
  getDeletedStats: async (userId) => {
    const sql = `
      SELECT 
        COUNT(*) as total_deleted,
        COUNT(DISTINCT tc.ticket_id) as tickets_with_deleted_messages
      FROM deleted_messages dm
      JOIN ticket_comments tc ON dm.comment_id = tc.comment_id
      WHERE dm.deleted_by_user_id = ?
    `;
    const [rows] = await db.query(sql, [userId]);
    return rows[0];
  },

  // Cleanup - xóa records của những comments đã bị xóa thật sự
  cleanupOrphanedRecords: async () => {
    const sql = `
      DELETE dm FROM deleted_messages dm
      LEFT JOIN ticket_comments tc ON dm.comment_id = tc.comment_id
      WHERE tc.comment_id IS NULL
    `;
    const [result] = await db.query(sql);
    return result.affectedRows;
  }
};

module.exports = DeletedMessage;