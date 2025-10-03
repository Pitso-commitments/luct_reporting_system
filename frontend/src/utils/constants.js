export const USER_ROLES = {
    STUDENT: 'student',
    LECTURER: 'lecturer',
    PRL: 'prl',
    PL: 'pl'
};

export const FACULTIES = [
    'Faculty of Information Technology',
    'Faculty of Business',
    'Faculty of Design',
    'Faculty of Multimedia',
    'Faculty of Architecture'
];

export const STREAMS = {
    IT: [
        'Software Engineering',
        'Data Science',
        'Cybersecurity',
        'Network Engineering',
        'Artificial Intelligence'
    ],
    BUSINESS: [
        'Business Administration',
        'Accounting',
        'Marketing',
        'Finance',
        'Human Resources'
    ]
};

export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        PROFILE: '/auth/profile'
    },
    REPORTS: {
        CREATE: '/reports',
        MY_REPORTS: '/reports/my-reports',
        ALL_REPORTS: '/reports/all',
        EXPORT: '/reports/export'
    },
    COURSES: {
        MY_COURSES: '/courses/my-courses',
        CREATE: '/courses',
        ASSIGN_LECTURER: '/courses'
    },
    RATINGS: {
        ADD: '/ratings',
        GET: '/ratings'
    }
};