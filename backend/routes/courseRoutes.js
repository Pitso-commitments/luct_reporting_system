const express = require('express');
const { 
    getMyCourses, 
    createCourse, 
    assignLecturer, 
    getLecturers,
    getAvailableCourses,
    enrollInCourse,
    getMyEnrolledCourses
} = require('../controllers/courseController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Student routes
router.get('/my-courses', auth, getMyCourses);
router.get('/available', auth, getAvailableCourses);
router.get('/my-enrolled', auth, getMyEnrolledCourses);
router.post('/:courseId/enroll', auth, enrollInCourse);

// PL routes
router.get('/lecturers', auth, requireRole(['pl']), getLecturers);
router.post('/', auth, requireRole(['pl']), createCourse);
router.put('/:courseId/assign-lecturer', auth, requireRole(['pl']), assignLecturer);

module.exports = router;