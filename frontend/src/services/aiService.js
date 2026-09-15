// frontend/src/services/aiService.js
import API from './api';

export const analyzeComplaint = async (title, description) => {
  try {
    const response = await API.post('/ai/analyze-complaint', { title, description });
    return response.data;
  } catch (error) {
    console.error('AI complaint analysis failed:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'AI service unavailable'
    };
  }
};

export const predictLeaveApproval = async (studentId, reason, dates) => {
  try {
    const response = await API.post('/ai/predict-leave', { studentId, reason, dates });
    return response.data;
  } catch (error) {
    console.error('AI leave prediction failed:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'AI service unavailable'
    };
  }
};

export const getStudentInsights = async (studentData) => {
  try {
    const response = await API.post('/ai/student-insights', studentData);
    return response.data;
  } catch (error) {
    console.error('AI student insights failed:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'AI service unavailable'
    };
  }
};

export const getAdminInsights = async () => {
  try {
    const response = await API.get('/ai/admin-insights');
    return response.data;
  } catch (error) {
    console.error('AI admin insights failed:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'AI service unavailable'
    };
  }
};

const aiService = {
  analyzeComplaint,
  predictLeaveApproval,
  getStudentInsights,
  getAdminInsights
};

export default aiService;
