import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Request interceptor to add auth token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => API.post('/auth/login', { email, password }),
  register: (userData) => API.post('/auth/register', userData),
  getProfile: () => API.get('/auth/profile'),
};

// Reports API
export const reportAPI = {
  create: (data) => API.post('/reports', data),
  getMyReports: () => API.get('/reports/my-reports'),
  getAllReports: () => API.get('/reports/all'),
  getStudentReports: () => API.get('/reports/student-reports'),
  addFeedback: (reportId, feedback) => API.put(`/reports/${reportId}/feedback`, { feedback }),
  exportReports: () => API.get('/reports/export', { 
    responseType: 'blob',
    timeout: 30000 // 30 seconds timeout for large files
  }),
  search: (searchTerm) => API.get(`/reports/search?q=${encodeURIComponent(searchTerm)}`),
};

// Courses API
export const courseAPI = {
  getMyCourses: () => API.get('/courses/my-courses'),
  getAvailableCourses: () => API.get('/courses/available'),
  getMyEnrolledCourses: () => API.get('/courses/my-enrolled'),
  enrollInCourse: (courseId) => API.post(`/courses/${courseId}/enroll`),
  getAllCourses: () => API.get('/courses'),
  create: (data) => API.post('/courses', data),
  assignLecturer: (courseId, lecturerId) => API.put(`/courses/${courseId}/assign-lecturer`, { lecturerId }),
  getLecturers: () => API.get('/courses/lecturers'),
};

// Ratings API
export const ratingAPI = {
  add: (data) => API.post('/ratings', data),
  getByReport: (reportId) => API.get(`/ratings/${reportId}`),
  getLecturerRatings: (lecturerId) => API.get(`/ratings/lecturer/${lecturerId}`),
  getMyRatings: () => API.get('/ratings/my-ratings'),
};

// Dashboard API
export const dashboardAPI = {
  getGuest: () => API.get('/dashboard/guest'),
};

export default API;