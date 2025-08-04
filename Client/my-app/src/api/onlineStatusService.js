import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api/online-status';

const onlineStatusService = {
  // Lấy trạng thái online của một user
  getUserStatus: async (userId, token) => {
    const response = await axios.get(`${API_BASE_URL}/user/${userId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Lấy trạng thái online của nhiều users
  getMultipleUsersStatus: async (userIds, token) => {
    const response = await axios.post(`${API_BASE_URL}/users`, 
      { userIds }, 
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },

  // Lấy tất cả users đang online
  getAllOnlineUsers: async (token) => {
    const response = await axios.get(`${API_BASE_URL}/all`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Cập nhật trạng thái online
  updateOnlineStatus: async (socketId, token) => {
    const response = await axios.put(`${API_BASE_URL}/online`, 
      { socketId }, 
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },

  // Đặt trạng thái offline
  setOfflineStatus: async (token) => {
    const response = await axios.put(`${API_BASE_URL}/offline`, 
      {}, 
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  }
};

export default onlineStatusService;