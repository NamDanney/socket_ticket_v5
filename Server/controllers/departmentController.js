const Department = require('../models/departmentModel');

exports.getAllDepartments = async (req, res) => {
  try {
    const rows = await Department.getAll();
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.createDepartment = async (req, res) => {
  try {
    const { department_name, description, manager_id } = req.body;
    await Department.create({ department_name, description, manager_id });
    res.json({ message: 'Tạo phòng ban thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { department_name, description, manager_id, is_active } = req.body;
    await Department.update(id, { department_name, description, manager_id, is_active });
    res.json({ message: 'Cập nhật phòng ban thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    await Department.delete(id);
    res.json({ message: 'Xóa phòng ban thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};