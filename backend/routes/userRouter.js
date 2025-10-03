const express = require('express');
const { 
    getUsers, 
    getUserById, 
    updateUser, 
    getLecturers 
} = require('../controllers/userController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// =================== Users ===================
router.get('/', auth, requireRole(['pl']), getUsers);

// =================== Lecturers ===================
router.get('/lecturers', auth, getLecturers);

// =================== User by ID ===================
router.get('/:userId', auth, getUserById);
router.put('/:userId', auth, updateUser);

module.exports = router;
