const express = require('express');
const router = express.Router();
const {
    createExpense,
    getExpenses
} = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
    .post(protect, authorize('admin', 'branch_admin'), createExpense)
    .get(protect, authorize('admin', 'branch_admin'), getExpenses);

module.exports = router;
