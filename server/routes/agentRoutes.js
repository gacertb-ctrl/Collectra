const express = require('express');
const router = express.Router();
const {
    getAgents,
    getAgentById,
    createAgent,
    updateAgent,
    deleteAgent
} = require('../controllers/agentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
    .get(protect, authorize('admin', 'branch_admin'), getAgents)
    .post(protect, authorize('admin', 'branch_admin'), createAgent);

router.route('/:id')
    .get(protect, authorize('admin', 'branch_admin'), getAgentById)
    .put(protect, authorize('admin', 'branch_admin'), updateAgent)
    .delete(protect, authorize('admin', 'branch_admin'), deleteAgent);

module.exports = router;
