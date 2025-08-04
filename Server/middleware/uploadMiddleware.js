const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Đảm bảo thư mục uploads/avatars tồn tại
const uploadDir = path.join(__dirname, '../uploads/avatars');
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Đảm bảo thư mục uploads/attachments tồn tại
const attachmentUploadDir = path.join(__dirname, '../uploads/attachments');
if (!fs.existsSync(attachmentUploadDir)){
    fs.mkdirSync(attachmentUploadDir, { recursive: true });
}

// Cấu hình lưu trữ file cho AVATAR
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Tạo tên file duy nhất: user_id-timestamp.extension
    const uniqueSuffix = req.user.id + '-' + Date.now();
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// Cấu hình bộ lọc file (chỉ chấp nhận ảnh)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Chỉ cho phép tải lên file ảnh!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 1024 * 1024 * 5 } // Giới hạn 5MB
});

// Cấu hình lưu trữ file cho ATTACHMENTS
const attachmentStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, attachmentUploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = req.user.id + '-' + Date.now();
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const uploadAttachment = multer({
  storage: attachmentStorage,
  fileFilter: fileFilter, // Có thể dùng chung fileFilter nếu chỉ cho phép ảnh
  limits: { fileSize: 1024 * 1024 * 10 } // Giới hạn 10MB cho file đính kèm
});


module.exports = { upload, uploadAttachment };