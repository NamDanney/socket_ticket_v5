const db = require('../config/db');

// Lấy tất cả FAQ đang hoạt động (cho người dùng xem)
exports.getActiveFaqs = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM faqs WHERE is_active = TRUE ORDER BY category, faq_id');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy tất cả FAQ (cho admin quản lý)
exports.getAllFaqs = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM faqs ORDER BY faq_id DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Tạo FAQ mới
exports.createFaq = async (req, res) => {
  try {
    const { question, answer, category } = req.body;
    await db.query('INSERT INTO faqs (question, answer, category) VALUES (?, ?, ?)', [question, answer, category]);
    res.status(201).json({ message: 'Tạo FAQ thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Cập nhật FAQ
exports.updateFaq = async (req, res) => {
  try {
    const { id } = req.params;
    const { question, answer, category, is_active } = req.body;
    await db.query('UPDATE faqs SET question = ?, answer = ?, category = ?, is_active = ? WHERE faq_id = ?', [question, answer, category, is_active, id]);
    res.json({ message: 'Cập nhật FAQ thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Xóa FAQ
exports.deleteFaq = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM faqs WHERE faq_id = ?', [id]);
    res.json({ message: 'Xóa FAQ thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};