const db = require('../config/db');

const Comment = {
  // Tạo một bình luận mới
  create: async (newComment) => {
    const { ticket_id, user_id, comment_text } = newComment;
    const sql = 'INSERT INTO ticket_comments (ticket_id, user_id, comment_text) VALUES (?, ?, ?)';
    const [result] = await db.query(sql, [ticket_id, user_id, comment_text]);
    return result.insertId;
  },

  // Lấy một bình luận bằng ID của nó
  getById: async (commentId) => {
    const sql = `
      SELECT 
        c.comment_id,
        c.ticket_id,
        c.comment_text,
        c.created_at,
        c.user_id as author_id,
        u.full_name as author_name,
        u.avatar_url,
        att.file_path as attachment_path,
        att.file_type as attachment_type
      FROM ticket_comments c
      JOIN users u ON c.user_id = u.user_id
      LEFT JOIN ticket_attachments att ON c.comment_id = att.comment_id
      WHERE c.comment_id = ?
    `;
    const [rows] = await db.query(sql, [commentId]);
    return rows[0];
  },

  // Lấy tất cả bình luận của một ticket (không bao gồm tin nhắn đã xóa bởi user)
  getByTicketId: async (ticketId, currentUserId = null) => {
    let sql = `
      SELECT 
        c.comment_id,
        c.comment_text,
        c.created_at,
        c.user_id as author_id,
        u.full_name as author_name,
        u.avatar_url,
        att.file_path as attachment_path,
        att.file_type as attachment_type
      FROM ticket_comments c
      JOIN users u ON c.user_id = u.user_id
      LEFT JOIN ticket_attachments att ON c.comment_id = att.comment_id
    `;
    
    const params = [ticketId];
    
    if (currentUserId) {
      sql += `
        LEFT JOIN deleted_messages dm ON c.comment_id = dm.comment_id AND dm.deleted_by_user_id = ?
        WHERE c.ticket_id = ? AND dm.id IS NULL
      `;
      params.unshift(currentUserId);
    } else {
      sql += ' WHERE c.ticket_id = ?';
    }
    
    sql += ' ORDER BY c.created_at ASC';
    
    const [rows] = await db.query(sql, params);
    return rows;
  },

  // Lấy tất cả bình luận của một ticket (bao gồm cả tin nhắn đã xóa - dành cho admin)
  getAllByTicketId: async (ticketId) => {
    const sql = `
      SELECT 
        c.comment_id,
        c.comment_text,
        c.created_at,
        c.user_id as author_id,
        u.full_name as author_name,
        u.avatar_url,
        att.file_path as attachment_path,
        att.file_type as attachment_type
      FROM ticket_comments c
      JOIN users u ON c.user_id = u.user_id
      LEFT JOIN ticket_attachments att ON c.comment_id = att.comment_id
      WHERE c.ticket_id = ?
      ORDER BY c.created_at ASC
    `;
    const [rows] = await db.query(sql, [ticketId]);
    return rows;
  }
};

module.exports = Comment;