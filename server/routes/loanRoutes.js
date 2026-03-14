const express = require('express');
const router = express.Router();
const {
    createLoan,
    getLoans,
    makeLoanPayment
} = require('../controllers/loanController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
    .post(protect, authorize('admin', 'branch_admin'), createLoan)
    .get(protect, getLoans);

router.post('/payment', protect, makeLoanPayment);

module.exports = router;
