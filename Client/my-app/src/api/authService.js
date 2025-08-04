import axios from 'axios';

const API_URL = 'http://localhost:5001/api/auth';

const requestOTP = (email, username) => {
  return axios.post(`${API_URL}/request-otp`, { email, username });
};

const register = (username, email, password, fullName, otp) => {
  return axios.post(`${API_URL}/register`, { username, email, password, full_name: fullName, otp });
};

const login = (identifier, password) => {
  return axios.post(`${API_URL}/login`, { identifier, password });
};

const requestPasswordResetOTP = (email) => {
  return axios.post(`${API_URL}/forgot-password/request-otp`, { email });
};

const verifyPasswordResetOTP = (email, otp) => {
  return axios.post(`${API_URL}/forgot-password/verify-otp`, { email, otp });
};

const resetPasswordWithOTP = (email, otp, newPassword) => {
  return axios.post(`${API_URL}/forgot-password/reset`, { email, otp, newPassword });
};

const authService = {
  requestOTP,
  register,
  login,
  requestPasswordResetOTP,
  verifyPasswordResetOTP,
  resetPasswordWithOTP,
};

export default authService;