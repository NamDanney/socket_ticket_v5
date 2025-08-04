import axios from 'axios';

const API_URL = 'http://localhost:5001/api/notifications';

const getUnreadNotifications = (token) => {
  return axios.get(API_URL, { headers: { Authorization: `Bearer ${token}` } });
};

const getRecentNotifications = (token, limit = 10) => {
  return axios.get(`${API_URL}/recent?limit=${limit}`, { headers: { Authorization: `Bearer ${token}` } });
};

const markAllAsRead = (token) => {
  return axios.post(`${API_URL}/mark-as-read`, {}, { headers: { Authorization: `Bearer ${token}` } });
};

const deleteNotification = async (notificationId, token) => {
  return axios.delete(`${API_URL}/${notificationId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
};

const deleteAllNotifications = async (token) => {
  return axios.delete(`${API_URL}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
};

const notificationService = {
  getUnreadNotifications,
  getRecentNotifications,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
};

export default notificationService;