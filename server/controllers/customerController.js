const Customer = require('../models/Customer');

// @desc    Register a new customer
// @route   POST /api/customers
// @access  Private
const registerCustomer = async (req, res) => {
    try {
        const {
            customer_code, name, phone, address, aadhaar_number, assigned_agent
        } = req.body;

        const customerExists = await Customer.findOne({ customer_code });

        if (customerExists) {
            return res.status(400).json({ message: 'Customer code already exists' });
        }

        const customerData = {
            customer_code,
            name,
            phone,
            address,
            aadhaar_number,
            assigned_agent: assigned_agent || req.user._id,
        };

        if (req.user.branch_id) {
            customerData.branch_id = req.user.branch_id;
        }

        const customer = await Customer.create(customerData);

        res.status(201).json(customer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all customers
// @route   GET /api/customers
// @access  Private
const getCustomers = async (req, res) => {
    try {
        let query = {};
        if (req.user.role !== 'admin' && req.user.branch_id) {
            query.branch_id = req.user.branch_id;
        }
        if (req.user.role === 'agent') {
            query.assigned_agent = req.user._id;
        }

        const customers = await Customer.find(query).populate('assigned_agent', 'name phone');
        res.json(customers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get customer by ID
// @route   GET /api/customers/:id
// @access  Private
const getCustomerById = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id).populate('assigned_agent', 'name phone');
        if (customer) {
            res.json(customer);
        } else {
            res.status(404).json({ message: 'Customer not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
const updateCustomer = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (customer) {
            customer.name = req.body.name || customer.name;
            customer.phone = req.body.phone || customer.phone;
            customer.address = req.body.address || customer.address;
            customer.aadhaar_number = req.body.aadhaar_number || customer.aadhaar_number;
            customer.status = req.body.status || customer.status;

            if (req.body.assigned_agent && req.user.role !== 'agent') {
                customer.assigned_agent = req.body.assigned_agent;
            }

            const updatedCustomer = await customer.save();
            res.json(updatedCustomer);
        } else {
            res.status(404).json({ message: 'Customer not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private (Admin/Branch Admin only)
const deleteCustomer = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (customer) {
            await customer.deleteOne();
            res.json({ message: 'Customer removed' });
        } else {
            res.status(404).json({ message: 'Customer not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    registerCustomer,
    getCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer
};
