const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const db = require('../config/db');
const { sendEmail } = require('../utils/mailer.js');

// Hàm tạo OTP 6 chữ số
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// 1. Hàm yêu cầu và gửi OTP
exports.requestOTP = async (req, res) => {
  try {
    const { email, username } = req.body;

    // Kiểm tra email và username đã tồn tại chưa
    const existingUserByEmail = await User.findByEmail(email);
    if (existingUserByEmail) {
      return res.status(400).json({ message: 'Email đã được sử dụng.' });
    }
    const existingUserByUsername = await User.findByUsername(username);
    if (existingUserByUsername) {
      return res.status(400).json({ message: 'Tên đăng nhập đã tồn tại.' });
    }

    // Tạo OTP và thời gian hết hạn (5 phút)
    const otp = generateOTP();
    const expires_at = new Date(Date.now() + 5 * 60 * 1000);

    // Lưu OTP vào CSDL, xóa OTP cũ nếu có
    await db.query('DELETE FROM user_otps WHERE email = ?', [email]);
    await db.query('INSERT INTO user_otps (email, otp, expires_at) VALUES (?, ?, ?)', [email, otp, expires_at]);

    // Gửi email chứa OTP
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
        <h2>Xác nhận đăng ký tài khoản</h2>
        <p>Cảm ơn bạn đã đăng ký tài khoản tại Hệ thống Quản lý Hỗ trợ Kỹ thuật. Mã OTP của bạn là:</p>
        <p style="font-size: 28px; font-weight: bold; letter-spacing: 3px; color: #00695C; margin: 20px 0; text-align: center;">${otp}</p>
        <p>Mã này sẽ hết hạn sau 5 phút. Vui lòng không chia sẻ mã này với bất kỳ ai.</p>
        <hr/>
        <p style="font-size: 0.9em; color: #888;">Nếu bạn không yêu cầu điều này, vui lòng bỏ qua email.</p>
      </div>
    `;
    await sendEmail(email, 'Mã OTP Xác Nhận Đăng Ký', emailHtml);

    res.status(200).json({ message: 'Mã OTP đã được gửi đến email của bạn.' });
  } catch (error) {
    console.error('Lỗi khi yêu cầu OTP:', error);
    res.status(500).json({ message: 'Không thể gửi OTP, vui lòng thử lại.' });
  }
};

// 2. Hàm xác thực OTP và hoàn tất đăng ký
exports.verifyAndRegister = async (req, res) => {
  try {
    // SỬA DÒNG NÀY: Đổi `fullName` thành `full_name` để khớp với request từ client
    const { username, email, password, full_name, otp } = req.body;

    // Tìm OTP hợp lệ trong CSDL
    const [otpRows] = await db.query(
      'SELECT * FROM user_otps WHERE email = ? AND otp = ? AND used = FALSE AND expires_at > NOW()',
      [email, otp]
    );

    if (otpRows.length === 0) {
      return res.status(400).json({ message: 'Mã OTP không hợp lệ hoặc đã hết hạn.' });
    }

    // Băm mật khẩu và tạo người dùng
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    const newUser = { username, email, password_hash, full_name: full_name };
    const userId = await User.create(newUser);

    // TỰ ĐỘNG GÁN VAI TRÒ CUSTOMER VÀ TẠO HỒ SƠ KHÁCH HÀNG
    // 1. Tìm role_id của 'Customer'
    const [customerRole] = await db.query("SELECT role_id FROM roles WHERE role_name = 'Customer'");
    if (customerRole.length > 0) {
      const customerRoleId = customerRole[0].role_id;
      // 2. Gán vai trò 'Customer' cho user mới
      await db.query('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [userId, customerRoleId]);
    } else {
      console.error("Vai trò 'Customer' không được tìm thấy trong CSDL.");
    }
    // 3. Tạo một bản ghi trong bảng 'customers' cho user mới
    await db.query('INSERT INTO customers (user_id, contact_person) VALUES (?, ?)', [userId, full_name]);


    // Đánh dấu OTP đã được sử dụng
    await db.query('UPDATE user_otps SET used = TRUE WHERE id = ?', [otpRows[0].id]);

    // Ghi nhận hoạt động đăng ký
    await db.query(
      'INSERT INTO activity_logs (user_id, action, description) VALUES (?, ?, ?)',
      [userId, 'register', `Tạo tài khoản mới: ${username}`]
    );
    const io = req.app.get('socketio');
    io.emit('activity_log_updated');


    res.status(201).json({ message: 'Đăng ký thành công!', userId });
  } catch (error) {
    console.error('Lỗi khi xác thực và đăng ký:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// exports.login = async (req, res) => {


//   try {
//     const { identifier, password } = req.body; 

//     let user;
//     if (identifier.includes('@')) {
//       user = await User.findByEmail(identifier);
//     } else {
//       user = await User.findByUsername(identifier);
//     }

//     if (!user) {
//       return res.status(401).json({ message: 'Tên đăng nhập/Email hoặc mật khẩu không đúng.' });
//     }

//     if (user.is_active === 0 || user.is_active === false) {
//       return res.status(403).json({ message: 'Tài khoản đã bị ngừng hoạt động. Vui lòng liên hệ quản trị viên.' });
//     }

//     const isMatch = await bcrypt.compare(password, user.password_hash);
//     if (!isMatch) {
//       return res.status(400).json({ message: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
//     }

//     // KHÔI PHỤC LẠI PAYLOAD TOKEN GỐC, SỬ DỤNG 'id'
//     const payload = { user: { id: user.user_id, role: user.role_name } };
//     const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

//     res.json({ token, user: { ...user, role: user.role_name } });
//   } catch (error) {
//     console.error('Lỗi đăng nhập:', error);
//     res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
//   }
// };

// 1. Yêu cầu OTP để reset mật khẩu

exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body; 

    // SỬA: JOIN với bảng roles để lấy role_name
    let user;
    const sql = `
      SELECT u.*, r.role_name
      FROM users u
      LEFT JOIN user_roles ur ON u.user_id = ur.user_id
      LEFT JOIN roles r ON ur.role_id = r.role_id
      WHERE ${identifier.includes('@') ? 'u.email = ?' : 'u.username = ?'}
      LIMIT 1
    `;
    const [rows] = await db.query(sql, [identifier]);
    user = rows[0];

    if (!user) {
      return res.status(401).json({ message: 'Tên đăng nhập/Email hoặc mật khẩu không đúng.' });
    }

    if (user.is_active === 0 || user.is_active === false) {
      return res.status(403).json({ message: 'Tài khoản đã bị ngừng hoạt động. Vui lòng liên hệ quản trị viên.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
    }

    // Trả về role_name cho frontend
    const payload = { user: { id: user.user_id, role: user.role_name } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

    // Ghi nhận hoạt động đăng nhập
    await db.query(
      'INSERT INTO activity_logs (user_id, action, description) VALUES (?, ?, ?)',
      [user.user_id, 'login', `Đăng nhập hệ thống`]
    );
    // Phát sự kiện realtime cho dashboard
    const io = req.app.get('socketio');
    io.emit('activity_log_updated');

    res.json({ token, user: { ...user, role: user.role_name } });
  } catch (error) {
    console.error('Lỗi đăng nhập:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};


exports.requestPasswordResetOTP = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findByEmail(email);

    // Luôn trả về thông báo thành công để tránh lộ thông tin email có tồn tại hay không
    if (!user) {
      return res.status(200).json({ message: 'Nếu email tồn tại trong hệ thống, một mã OTP đã được gửi đi.' });
    }

    const otp = generateOTP();
    const expires_at = new Date(Date.now() + 5 * 60 * 1000); // 5 phút

    await db.query('DELETE FROM user_otps WHERE email = ?', [email]);
    await db.query('INSERT INTO user_otps (email, otp, expires_at) VALUES (?, ?, ?)', [email, otp, expires_at]);

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
        <h2>Yêu cầu đặt lại mật khẩu</h2>
        <p>Chúng tôi đã nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Mã OTP của bạn là:</p>
        <p style="font-size: 28px; font-weight: bold; letter-spacing: 3px; color: #00695C; margin: 20px 0; text-align: center;">${otp}</p>
        <p>Mã này sẽ hết hạn sau 5 phút.</p>
      </div>
    `;
    await sendEmail(email, 'Mã OTP Đặt Lại Mật Khẩu', emailHtml);

    res.status(200).json({ message: 'Nếu email tồn tại trong hệ thống, một mã OTP đã được gửi đi.' });
  } catch (error) {
    console.error('Lỗi khi yêu cầu OTP reset mật khẩu:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// 2. Xác thực OTP
exports.verifyPasswordResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const [otpRows] = await db.query(
      'SELECT * FROM user_otps WHERE email = ? AND otp = ? AND used = FALSE AND expires_at > NOW()',
      [email, otp]
    );

    if (otpRows.length === 0) {
      return res.status(400).json({ message: 'Mã OTP không hợp lệ hoặc đã hết hạn.' });
    }

    res.status(200).json({ message: 'Xác thực OTP thành công.' });
  } catch (error) {
    console.error('Lỗi xác thực OTP:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// 3. Đặt lại mật khẩu mới
exports.resetPasswordWithOTP = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    // Xác thực lại OTP một lần nữa để đảm bảo an toàn
    const [otpRows] = await db.query(
      'SELECT * FROM user_otps WHERE email = ? AND otp = ? AND used = FALSE AND expires_at > NOW()',
      [email, otp]
    );
    if (otpRows.length === 0) {
      return res.status(400).json({ message: 'Yêu cầu không hợp lệ. Vui lòng thử lại từ đầu.' });
    }

    // Cập nhật mật khẩu
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(newPassword, salt);
    await db.query('UPDATE users SET password_hash = ? WHERE email = ?', [password_hash, email]);

    // Đánh dấu OTP đã sử dụng
    await db.query('UPDATE user_otps SET used = TRUE WHERE id = ?', [otpRows[0].id]);

    res.status(200).json({ message: 'Mật khẩu đã được cập nhật thành công.' });
  } catch (error) {
    console.error('Lỗi khi đặt lại mật khẩu:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy các thông báo gần đây của user
exports.getRecentNotifications = async (req, res) => {
  try {
    // SỬA: Đọc đúng user_id từ token
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 10; // Lấy 10 thông báo mặc định
    const sql = 'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ?';
    const [notifications] = await db.query(sql, [userId, limit]);

    res.json(notifications);
  } catch (error) {
    console.error('Lỗi khi lấy thông báo:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Đánh dấu tất cả thông báo là đã đọc
exports.markAllAsRead = async (req, res) => {
  try {
    // SỬA: Đọc đúng user_id từ token
    const userId = req.user.id;
    await db.query('UPDATE notifications SET is_read = TRUE, read_at = NOW() WHERE user_id = ? AND is_read = FALSE', [userId]);
    res.json({ message: 'Tất cả thông báo đã được đánh dấu là đã đọc.' });
  } catch (error) {
    console.error('Lỗi khi đánh dấu tất cả thông báo là đã đọc:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Xóa tất cả thông báo của người dùng
exports.deleteAllNotifications = async (req, res) => {
  try {
    // SỬA: Đọc đúng user_id từ token
    const userId = req.user.id;
    await db.query('DELETE FROM notifications WHERE user_id = ?', [userId]);
    res.status(200).json({ message: 'Tất cả thông báo đã được xóa.' });
  } catch (error) {
    console.error('Lỗi khi xóa tất cả thông báo:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};