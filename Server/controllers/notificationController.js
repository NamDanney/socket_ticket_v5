const db = require('../config/db');

// Lấy tất cả thông báo chưa đọc của người dùng (giữ nguyên để lấy số đếm)
exports.getUnreadNotifications = async (req, res) => {
  try {
    // SỬA: Đọc đúng user_id
    const userId = req.user.user_id;
    const sql = 'SELECT * FROM notifications WHERE user_id = ? AND is_read = FALSE ORDER BY created_at DESC';
    const [notifications] = await db.query(sql, [userId]);
    res.json(notifications);
  } catch (error) {
    console.error('Lỗi khi lấy thông báo:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// THÊM HÀM MỚI: Lấy các thông báo gần đây (đã đọc và chưa đọc)
exports.getRecentNotifications = async (req, res) => {
  try {
    // SỬA: Đọc đúng user_id từ token
    const userId = req.user.user_id || req.user.id;
    const limit = parseInt(req.query.limit) || 10;
    const sql = 'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ?';
    const [notifications] = await db.query(sql, [userId, limit]);
    res.json(notifications);
  } catch (error) {
    console.error('Lỗi khi lấy thông báo gần đây:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Đánh dấu tất cả thông báo là đã đọc
exports.markAllAsRead = async (req, res) => {
  try {
    // SỬA: Đọc đúng user_id
    const userId = req.user.user_id;
    await db.query('UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE', [userId]);
    res.status(200).json({ message: 'Tất cả thông báo đã được đánh dấu là đã đọc.' });
  } catch (error) {
    console.error('Lỗi khi đánh dấu đã đọc:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Xóa một thông báo
exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    // Đọc đúng user_id từ token
    const userId = req.user.user_id || req.user.id;
    // Chỉ xóa thông báo của chính user
    const [result] = await db.query('DELETE FROM notifications WHERE notification_id = ? AND user_id = ?', [id, userId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Không tìm thấy thông báo hoặc không có quyền xóa.' });
    }
    res.status(200).json({ message: 'Xóa thông báo thành công.' });
  } catch (error) {
    console.error('Lỗi khi xóa thông báo:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Xóa tất cả thông báo của người dùng
exports.deleteAllNotifications = async (req, res) => {
  try {
    // Đọc đúng user_id từ token
    const userId = req.user.user_id || req.user.id;
    await db.query('DELETE FROM notifications WHERE user_id = ?', [userId]);
    res.status(200).json({ message: 'Tất cả thông báo đã được xóa.' });
  } catch (error) {
    console.error('Lỗi khi xóa tất cả thông báo:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};