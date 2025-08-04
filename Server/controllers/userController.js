const db = require('../config/db');
const User = require('../models/userModel'); // Thêm dòng này
const bcrypt = require('bcryptjs'); // Thêm dòng này

// Lấy danh sách user và vai trò
exports.getAllUsersWithRoles = async (req, res) => {
  try {
    const sql = `
      SELECT u.user_id, u.username, u.email, u.full_name, u.is_active, r.role_name
      FROM users u
      LEFT JOIN user_roles ur ON u.user_id = ur.user_id
      LEFT JOIN roles r ON ur.role_id = r.role_id
      ORDER BY u.user_id ASC
    `;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (error) {
    console.error('Lỗi lấy danh sách user:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Gán vai trò cho user
exports.assignRole = async (req, res) => {
  try {
    const { user_id, role_id } = req.body;
    // Xóa tất cả vai trò cũ của user
    await db.query('DELETE FROM user_roles WHERE user_id = ?', [user_id]);
    // Thêm vai trò mới
    await db.query('INSERT INTO user_roles (user_id, role_id, assigned_by) VALUES (?, ?, ?)', [user_id, role_id, req.user.id]);
    res.json({ message: 'Cập nhật vai trò thành công.' });
  } catch (error) {
    console.error('Lỗi gán vai trò:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy danh sách tất cả role
exports.getAllRoles = async (req, res) => {
  try {
    const [roles] = await db.query('SELECT * FROM roles');
    res.json(roles);
  } catch (error) {
    console.error('Lỗi lấy roles:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Xóa user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 1. Xóa các phiên websocket đang hoạt động
    await db.query('DELETE FROM websocket_sessions WHERE user_id = ?', [id]);
    
    // 2. Xóa các thông báo của user
    await db.query('DELETE FROM notifications WHERE user_id = ?', [id]);

    // 3. Xóa các bình luận của user
    await db.query('DELETE FROM ticket_comments WHERE user_id = ?', [id]);

    // 4. Xóa các file đính kèm của user
    await db.query('DELETE FROM ticket_attachments WHERE uploaded_by = ?', [id]);

    // 5. Xóa lịch sử thay đổi do user thực hiện
    await db.query('DELETE FROM ticket_history WHERE changed_by = ?', [id]);

    // 6. Xóa lịch sử xóa chat của user
    await db.query('DELETE FROM chat_history_deletions WHERE user_id = ?', [id]);

    // 7. Xóa các vai trò mà user này đã gán cho người khác
    await db.query('UPDATE user_roles SET assigned_by = NULL WHERE assigned_by = ?', [id]);

    // 8. Xóa vai trò của chính user đó
    await db.query('DELETE FROM user_roles WHERE user_id = ?', [id]);

    // 9. Xóa hồ sơ kỹ thuật viên (nếu có)
    await db.query('DELETE FROM technicians WHERE user_id = ?', [id]);

    // 10. Xử lý và xóa hồ sơ khách hàng (nếu có)
    // Tìm customer_id của user này
    const [customerRows] = await db.query('SELECT customer_id FROM customers WHERE user_id = ?', [id]);
    if (customerRows.length > 0) {
      const customerId = customerRows[0].customer_id;

      // Tìm tất cả ticket của khách hàng này
      const [ticketRows] = await db.query('SELECT ticket_id FROM tickets WHERE customer_id = ?', [customerId]);
      const ticketIds = ticketRows.map(t => t.ticket_id);

      if (ticketIds.length > 0) {
        const ticketIdsPlaceholder = ticketIds.map(() => '?').join(',');
        // Xóa tất cả dữ liệu liên quan đến các ticket này
        await db.query(`DELETE FROM ticket_history WHERE ticket_id IN (${ticketIdsPlaceholder})`, ticketIds);
        await db.query(`DELETE FROM ticket_comments WHERE ticket_id IN (${ticketIdsPlaceholder})`, ticketIds);
        await db.query(`DELETE FROM ticket_attachments WHERE ticket_id IN (${ticketIdsPlaceholder})`, ticketIds);
        await db.query(`DELETE FROM notifications WHERE ticket_id IN (${ticketIdsPlaceholder})`, ticketIds);
        await db.query(`DELETE FROM ticket_sla WHERE ticket_id IN (${ticketIdsPlaceholder})`, ticketIds);
        await db.query(`DELETE FROM chat_history_deletions WHERE ticket_id IN (${ticketIdsPlaceholder})`, ticketIds);
        
        // Xóa các ticket
        await db.query(`DELETE FROM tickets WHERE ticket_id IN (${ticketIdsPlaceholder})`, ticketIds);
      }
      
      // Sau khi xóa hết ticket, giờ mới xóa khách hàng
      await db.query('DELETE FROM customers WHERE user_id = ?', [id]);
    }

    // 11. Cập nhật các phòng ban mà user này đang làm quản lý (set về null)
    await db.query('UPDATE departments SET manager_id = NULL WHERE manager_id = ?', [id]);

    // 12. Cuối cùng, xóa user
    await db.query('DELETE FROM users WHERE user_id = ?', [id]);

    res.json({ message: 'Xóa user và tất cả dữ liệu liên quan thành công.' });
  } catch (error) {
    console.error('Lỗi xóa user:', error);
    res.status(500).json({ message: error.sqlMessage || 'Lỗi máy chủ nội bộ' });
  }
};

// Sửa user
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, email } = req.body;
    await db.query('UPDATE users SET full_name = ?, email = ? WHERE user_id = ?', [full_name, email, id]);
    res.json({ message: 'Cập nhật user thành công.' });
  } catch (error) {
    console.error('Lỗi cập nhật user:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Thêm user (Admin tạo user mới)
exports.createUser = async (req, res) => {
  try {
    const { username, email, password, full_name } = req.body;
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    const [result] = await db.query(
      'INSERT INTO users (username, email, password_hash, full_name) VALUES (?, ?, ?, ?)',
      [username, email, password_hash, full_name]
    );
    res.json({ message: 'Tạo user thành công.', user_id: result.insertId });
  } catch (error) {
    console.error('Lỗi tạo user:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
}

// Cập nhật trạng thái hoạt động của user
exports.updateUserActiveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;
    await db.query('UPDATE users SET is_active = ? WHERE user_id = ?', [is_active, id]);
    res.json({ message: 'Cập nhật trạng thái hoạt động thành công.' });
  } catch (error) {
    console.error('Lỗi cập nhật trạng thái hoạt động:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy thông tin user hiện tại
exports.getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId); // Sửa lại: bỏ require
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy user.' });
    }
    // Trả về các trường cần thiết
    res.json({
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      is_active: user.is_active,
      phone: user.phone,
      avatar_url: user.avatar_url
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// User tự cập nhật thông tin cá nhân
exports.updateMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, email, phone } = req.body;

    // Kiểm tra email mới có bị trùng không
    if (email !== req.user.email) {
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: 'Email này đã được sử dụng.' });
      }
    }

    await db.query(
      'UPDATE users SET full_name = ?, email = ?, phone = ? WHERE user_id = ?',
      [full_name, email, phone, userId]
    );

    const updatedUser = await User.findById(userId);
    res.json({ message: 'Cập nhật thông tin thành công!', user: updatedUser });
  } catch (error) {
    console.error('Lỗi cập nhật profile:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// User tự đổi mật khẩu
exports.changeMyPassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(userId); 
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy user.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Mật khẩu hiện tại không đúng.' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(newPassword, salt);

    await db.query('UPDATE users SET password_hash = ? WHERE user_id = ?', [password_hash, userId]);

    res.json({ message: 'Đổi mật khẩu thành công!' });
  } catch (error) {
    console.error('Lỗi đổi mật khẩu:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// User upload avatar
exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Vui lòng chọn một file ảnh.' });
    }
    const userId = req.user.id;
    // Đường dẫn file sẽ được lưu vào CSDL
    const avatarUrl = `uploads/avatars/${req.file.filename}`;

    await db.query('UPDATE users SET avatar_url = ? WHERE user_id = ?', [avatarUrl, userId]);

    res.json({ message: 'Cập nhật ảnh đại diện thành công!', avatar_url: avatarUrl });
  } catch (error) {
    console.error('Lỗi upload avatar:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Cập nhật vai trò của user
exports.updateUserRole = async (req, res) => {
  try {
    const { user_id, role_id } = req.body;
    // Kiểm tra nếu user hiện tại là Admin thì không cho phép đổi vai trò
    const [rows] = await db.query(
      `SELECT r.role_name FROM user_roles ur JOIN roles r ON ur.role_id = r.role_id WHERE ur.user_id = ?`,
      [user_id]
    );
    if (rows.length > 0 && rows[0].role_name === 'Admin') {
      return res.status(403).json({ message: 'Không thể thay đổi vai trò của Admin.' });
    }
    // Xóa tất cả vai trò cũ của user
    await db.query('DELETE FROM user_roles WHERE user_id = ?', [user_id]);
    // Thêm vai trò mới
    await db.query('INSERT INTO user_roles (user_id, role_id, assigned_by) VALUES (?, ?, ?)', [user_id, role_id, req.user.id]);
    res.json({ message: 'Cập nhật vai trò thành công.' });
  } catch (error) {
    console.error('Lỗi cập nhật vai trò:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

