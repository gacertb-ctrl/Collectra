const express = require('express');
const router = express.Router();
const {
    createChitGroup,
    getChitGroups,
    getChitDetails,
    addMemberToChit,
    makeChitPayment,
    processChitPayout
} = require('../controllers/chitController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
    .post(protect, authorize('admin', 'branch_admin'), createChitGroup)
    .get(protect, getChitGroups);

router.get('/:id', protect, getChitDetails);
router.post('/:id/add-member', protect, addMemberToChit);

router.post('/payment', protect, makeChitPayment);
router.post('/payout', protect, authorize('admin', 'branch_admin'), processChitPayout);

module.exports = router;
