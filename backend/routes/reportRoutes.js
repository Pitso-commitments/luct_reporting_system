const express = require('express');
const { 
    createReport, 
    getMyReports, 
    getAllReports, 
    addFeedback, 
    exportReports, 
    searchReports,
    getStudentReports 
} = require('../controllers/reportController'); // ✅ Make sure all functions are imported
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, requireRole(['lecturer']), createReport);
router.get('/my-reports', auth, requireRole(['lecturer']), getMyReports);
router.get('/all', auth, requireRole(['prl', 'pl', 'student']), getAllReports); // ✅ Added student role
router.get('/student-reports', auth, requireRole(['student']), getStudentReports); // ✅ Optional: dedicated student route
// Allow both Principal Lecturer (prl) and Program Leader (pl) to add feedback
router.put('/:reportId/feedback', auth, requireRole(['prl', 'pl']), addFeedback);
router.get('/export', auth, requireRole(['pl']), exportReports);
router.get('/search', auth, searchReports); // ✅ Now searchReports is defined

module.exports = router;