const Technician = require('../models/technicianModel');

exports.getAllTechnicians = async (req, res) => {
  try {
    const rows = await Technician.getAll();
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.createTechnician = async (req, res) => {
  try {
    const {
      user_id,
      department_id,
      skill_level = 'junior',
      specialization = null,
      max_concurrent_tickets = 5,
      is_available = true,
      shift_start = null,
      shift_end = null
    } = req.body;
    await Technician.create({
      user_id,
      department_id,
      skill_level,
      specialization,
      max_concurrent_tickets,
      is_available,
      shift_start,
      shift_end
    });
    res.json({ message: 'Thêm kỹ thuật viên thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.updateTechnician = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      department_id,
      skill_level,
      specialization,
      max_concurrent_tickets,
      is_available,
      shift_start,
      shift_end
    } = req.body;
    await Technician.update(id, {
      department_id,
      skill_level,
      specialization,
      max_concurrent_tickets,
      is_available,
      shift_start,
      shift_end
    });
    res.json({ message: 'Cập nhật kỹ thuật viên thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.deleteTechnician = async (req, res) => {
  try {
    const { id } = req.params;
    await Technician.delete(id);
    res.json({ message: 'Xóa kỹ thuật viên thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};