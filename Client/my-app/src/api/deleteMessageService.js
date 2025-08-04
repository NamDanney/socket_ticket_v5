import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api/comments';

const deleteMessageService = {
  // Xóa tin nhắn (soft delete)
  deleteMessage: async (commentId, token) => {
    const response = await axios.delete(`${API_BASE_URL}/${commentId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Khôi phục tin nhắn đã xóa
  restoreMessage: async (commentId, ticketId, token) => {
    const response = await axios.put(`${API_BASE_URL}/${commentId}/restore`, 
      { ticketId }, 
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  }
};

export default deleteMessageService;