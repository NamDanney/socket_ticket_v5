import axios from 'axios';

const API_URL = 'http://localhost:5001/api/comments';

const getCommentsByTicketId = (ticketId, token) => {
  return axios.get(`${API_URL}/ticket/${ticketId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const createComment = (ticketId, formData, token) => {
  // SỬA LỖI: Gửi trực tiếp formData và để axios tự động đặt Content-Type
  return axios.post(`${API_URL}/ticket/${ticketId}`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const commentService = {
  getCommentsByTicketId,
  createComment,
};

export default commentService;