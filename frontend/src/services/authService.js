// frontend/src/services/authService.js
import API from './api';

// Student Register
export const studentRegister = (data) => {
  return API.post('/auth/register', data);
};

// Student Login
export const studentLogin = (data) => {
  return API.post('/auth/login', data);
};

// Admin Register
export const adminRegister = (data) => {
  return API.post('/auth/register-admin', data);
};

// Admin Login
export const adminLogin = (data) => {
  return API.post('/auth/login-admin', data);
};