const WebsocketSession = require('../models/websocketSessionModel');

exports.getAllSessions = async (req, res) => {
  try {
    const sessions = await WebsocketSession.getAllActive();
    res.json(sessions);
  } catch (error) {
    console.error('[WebsocketSession] Lỗi getAllSessions:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};

exports.forceLogout = async (req, res) => {
  try {
    const { user_id } = req.params;
    const sessions = await WebsocketSession.getByUserId(user_id);
    const io = req.app.get('socketio');
    console.log(`[WebsocketSession] Đăng xuất từ xa user_id: ${user_id}, số phiên: ${sessions.length}`);
    sessions.forEach(sess => {
      console.log(`[WebsocketSession] Emit force_logout tới socket_id: ${sess.socket_id}, session_id: ${sess.session_id}`);
      io.to(sess.socket_id).emit('force_logout');
      WebsocketSession.deactivate(sess.session_id);
    });
    res.json({ message: 'Đã đăng xuất từ xa user_id: ' + user_id });
  } catch (error) {
    console.error('[WebsocketSession] Lỗi forceLogout:', error);
    res.status(500).json({ message: 'Lỗi máy chủ nội bộ' });
  }
};