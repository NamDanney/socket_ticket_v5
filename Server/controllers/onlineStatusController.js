const UserOnlineStatus = require('../models/userOnlineStatusModel');

// Lấy trạng thái online của một user
exports.getUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const status = await UserOnlineStatus.getStatus(userId);
    res.json(status);
  } catch (error) {
    console.error('Lỗi khi lấy trạng thái online:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy trạng thái online của nhiều users
exports.getMultipleUsersStatus = async (req, res) => {
  try {
    const { userIds } = req.body; // Mảng user IDs
    
    if (!Array.isArray(userIds)) {
      return res.status(400).json({ message: 'userIds phải là một mảng' });
    }
    
    const statuses = await UserOnlineStatus.getMultipleStatus(userIds);
    res.json(statuses);
  } catch (error) {
    console.error('Lỗi khi lấy trạng thái online của nhiều users:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Lấy tất cả users đang online
exports.getAllOnlineUsers = async (req, res) => {
  try {
    const onlineUsers = await UserOnlineStatus.getAllOnlineUsers();
    res.json(onlineUsers);
  } catch (error) {
    console.error('Lỗi khi lấy danh sách users online:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Cập nhật trạng thái online (thường được gọi từ heartbeat)
exports.updateOnlineStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const socketId = req.body.socketId;
    
    await UserOnlineStatus.setOnline(userId, socketId);
    res.json({ message: 'Trạng thái online đã được cập nhật' });
  } catch (error) {
    console.error('Lỗi khi cập nhật trạng thái online:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Đặt trạng thái offline
exports.setOfflineStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    
    await UserOnlineStatus.setOffline(userId);
    res.json({ message: 'Trạng thái offline đã được cập nhật' });
  } catch (error) {
    console.error('Lỗi khi cập nhật trạng thái offline:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

// Cleanup users không hoạt động
exports.cleanupInactiveUsers = async (req, res) => {
  try {
    const timeoutMinutes = req.query.timeout || 30;
    const affectedRows = await UserOnlineStatus.cleanupInactiveUsers(timeoutMinutes);
    
    res.json({ 
      message: `Đã cleanup ${affectedRows} users không hoạt động`,
      affectedRows 
    });
  } catch (error) {
    console.error('Lỗi khi cleanup users không hoạt động:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};