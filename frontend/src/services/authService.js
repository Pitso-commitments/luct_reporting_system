import API from './api';

export const authService = {
    login: (email, password) => API.post('/auth/login', { email, password }),
    register: (userData) => API.post('/auth/register', userData),
    getProfile: () => API.get('/auth/profile')
};

export const dashboardService = {
    getGuest: () => API.get('/dashboard/guest')
};