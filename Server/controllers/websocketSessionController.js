const WebsocketSession = require('../models/websocketSessionModel');

exports.getAllSessions = async (req, res) => {
  try {
    const sessions = await WebsocketSession.getAllActive();
    return res.json(sessions);
  } catch (error) {
    console.error('[WebsocketSession] Lỗi getAllSessions:', error);
    return res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.forceLogout = async (req, res) => {
  try {
    const { user_id } = req.params;
    // Lấy danh sách phiên của user từ Model
    const sessions = await WebsocketSession.getByUserId(user_id);

    // Gọi service để xử lý socket emit và deactivate
    await WebsocketSession.forceLogoutSessions(sessions, req.app.get('socketio'));

    return res.json({ message: `Đã đăng xuất từ xa user_id: ${user_id}` });
  } catch (error) {
    console.error('[WebsocketSession] Lỗi forceLogout:', error);
    return res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};