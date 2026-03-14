const Loan = require('../models/Loan');
const LoanPayment = require('../models/LoanPayment');

// @desc    Create a new loan
// @route   POST /api/loans
// @access  Private (Admin/Branch Admin)
const createLoan = async (req, res) => {
    try {
        const { customer_id, loan_amount, interest_rate, duration_months, emi_amount, start_date } = req.body;

        const loan = await Loan.create({
            customer_id,
            loan_amount,
            balance_amount: loan_amount,
            interest_rate,
            duration_months,
            emi_amount,
            start_date
        });

        res.status(201).json(loan);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all loans
// @route   GET /api/loans
// @access  Private
const getLoans = async (req, res) => {
    try {
        // Basic filter logic (would want branch filtering here too)
        const loans = await Loan.find().populate('customer_id', 'name phone');
        res.json(loans);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Make loan payment
// @route   POST /api/loans/payment
// @access  Private
const makeLoanPayment = async (req, res) => {
    try {
        const { loan_id, installment_no, amount, status } = req.body;

        const payment = await LoanPayment.create({
            loan_id,
            installment_no,
            amount,
            collected_by: req.user._id,
            status: status || 'paid'
        });

        res.status(201).json(payment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createLoan,
    getLoans,
    makeLoanPayment
};
