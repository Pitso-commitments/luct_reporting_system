import API from './api';

export const authService = {
    login: (email, password) => API.post('/auth/login', { email, password }),
    register: (userData) => API.post('/auth/register', userData),
    getProfile: () => API.get('/auth/profile')
};

export const dashboardService = {
    getGuest: () => API.get('/dashboard/guest')
};

// Re-export commonly used services to maintain backward compatibility with older imports
import { reportAPI, ratingAPI } from './api';

export const reportService = {
    create: (data) => reportAPI.create(data),
    getMyReports: () => reportAPI.getMyReports(),
    getAllReports: () => reportAPI.getAllReports(),
    getStudentReports: () => reportAPI.getStudentReports(),
    addFeedback: (reportId, feedback) => reportAPI.addFeedback(reportId, feedback),
    exportReports: () => reportAPI.exportReports(),
    search: (q) => reportAPI.search(q)
};

export const ratingService = {
    add: (data) => ratingAPI.add(data),
    getByReport: (reportId) => ratingAPI.getByReport(reportId),
    getLecturerRatings: (lecturerId) => ratingAPI.getLecturerRatings(lecturerId),
    getMyRatings: () => ratingAPI.getMyRatings()
};