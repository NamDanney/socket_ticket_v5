const SlaPolicy = require('../models/slaPolicyModel');

exports.getAllPolicies = async (req, res) => {
  try {
    const policies = await SlaPolicy.getAll();
    res.json(policies);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.createPolicy = async (req, res) => {
  try {
    const id = await SlaPolicy.create(req.body);
    res.json({ message: 'Thêm chính sách SLA thành công.', sla_id: id });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.updatePolicy = async (req, res) => {
  try {
    await SlaPolicy.update(req.params.id, req.body);
    res.json({ message: 'Cập nhật chính sách SLA thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.deletePolicy = async (req, res) => {
  try {
    await SlaPolicy.delete(req.params.id);
    res.json({ message: 'Xóa chính sách SLA thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};