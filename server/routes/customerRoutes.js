const express = require('express');
const router = express.Router();
const {
    registerCustomer,
    getCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer
} = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
    .post(protect, registerCustomer)
    .get(protect, getCustomers);

router.route('/:id')
    .get(protect, getCustomerById)
    .put(protect, updateCustomer)
    .delete(protect, authorize('admin', 'branch_admin'), deleteCustomer);

module.exports = router;
