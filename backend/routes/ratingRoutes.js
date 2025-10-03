const express = require('express');
const { addRating, getRatings, getLecturerRatings, getMyRatings } = require('../controllers/ratingController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, addRating);
router.get('/:reportId', auth, getRatings);
router.get('/lecturer/:lecturerId', auth, getLecturerRatings);
router.get('/my/ratings', auth, getMyRatings);

module.exports = router;