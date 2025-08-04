const db = require('../config/db');

// Middleware để kiểm tra vai trò người dùng
const checkRole = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      // KHÔI PHỤC LẠI LOGIC ĐỌC 'id' TỪ TOKEN
      const userId = req.user.id; 

      const [userRoleRows] = await db.query('SELECT role_id FROM user_roles WHERE user_id = ?', [userId]);

      if (userRoleRows.length === 0) {
        return res.status(403).json({ message: 'Không có quyền truy cập. Không tìm thấy vai trò.' });
      }

      const userRoleId = userRoleRows[0].role_id;
      const [roleRows] = await db.query('SELECT role_name FROM roles WHERE role_id = ?', [userRoleId]);

      if (roleRows.length === 0 || !allowedRoles.includes(roleRows[0].role_name)) {
        return res.status(403).json({ message: 'Không có quyền truy cập.' });
      }

      next();
    } catch (error) {
      console.error('Lỗi kiểm tra vai trò:', error);
      res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
    }
  };
};

module.exports = { checkRole };