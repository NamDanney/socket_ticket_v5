import axios from 'axios';

const API_URL = 'http://localhost:5001/api/tickets';

// Lấy tất cả tickets, yêu cầu có token
const getAllTickets = (token) => {
  return axios.get(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const createTicket = (ticketData, token) => {
  return axios.post(API_URL, ticketData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const getTicketById = (id, token) => {
  return axios.get(`${API_URL}/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const getAllStatuses = (token) => {
  return axios.get(`${API_URL}/statuses`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const updateTicketStatus = (ticketId, statusId, token) => {
  return axios.put(`${API_URL}/${ticketId}/status`, { status_id: statusId }, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const getAllCategories = (token) => {
  return axios.get(`${API_URL}/categories`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const ticketService = {
  getAllTickets,
  createTicket,
  getTicketById,
  getAllStatuses,
  updateTicketStatus,
  getAllCategories,
};

export default ticketService;