import API from './api';

const reportService = {
  create: (data) => API.post('/reports', data),
  getMyReports: () => API.get('/reports/my-reports'),
  getAllReports: () => API.get('/reports/all'),
  getStudentReports: () => API.get('/reports/student-reports'),
  addFeedback: (reportId, feedback) => API.put(`/reports/${reportId}/feedback`, { feedback }),
  exportReports: () => API.get('/reports/export', { responseType: 'blob' }),
  search: (q) => API.get(`/reports/search?q=${encodeURIComponent(q)}`),
};

export default reportService;
