const Category = require('../models/categoryModel');

exports.getAllCategories = async (req, res) => {
  try {
    const rows = await Category.getAll();
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { category_name, description, parent_id, is_active } = req.body;
    await Category.create({ category_name, description, parent_id, is_active });
    res.json({ message: 'Tạo danh mục thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_name, description, parent_id, is_active } = req.body;
    await Category.update(id, { category_name, description, parent_id, is_active });
    res.json({ message: 'Cập nhật danh mục thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    await Category.delete(id);
    res.json({ message: 'Xóa danh mục thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.countTicketsByCategory = async (req, res) => {
  try {
    const rows = await Category.countTicketsByCategory();
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};