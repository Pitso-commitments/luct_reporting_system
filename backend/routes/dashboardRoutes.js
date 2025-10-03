const express = require('express');
const { getGuestDashboard } = require('../controllers/dashboardController');
const router = express.Router();

router.get('/guest', getGuestDashboard);

module.exports = router;