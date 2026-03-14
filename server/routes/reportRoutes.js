const express = require('express');
const router = express.Router();
const {
    getDailyCollection,
    getAgentPerformance,
    getDashboardStats
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/daily-collection', protect, authorize('admin', 'branch_admin'), getDailyCollection);
router.get('/agent-performance', protect, authorize('admin', 'branch_admin'), getAgentPerformance);
router.get('/dashboard', protect, getDashboardStats);

module.exports = router;
