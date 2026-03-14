const Expense = require('../models/Expense');

// @desc    Create new expense
// @route   POST /api/expenses
// @access  Private (Admin/Branch Admin)
const createExpense = async (req, res) => {
    try {
        const { expense_title, amount, category, description, expense_date } = req.body;

        const expenseData = {
            expense_title,
            amount,
            category,
            description,
            expense_date,
        };

        if (req.user.branch_id) {
            expenseData.branch_id = req.user.branch_id;
        }

        const expense = await Expense.create(expenseData);

        res.status(201).json(expense);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all expenses
// @route   GET /api/expenses
// @access  Private (Admin/Branch Admin)
const getExpenses = async (req, res) => {
    try {
        let query = {};
        if (req.user.role !== 'admin' && req.user.branch_id) {
            query.branch_id = req.user.branch_id;
        }

        const expenses = await Expense.find(query).sort({ expense_date: -1 });
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createExpense,
    getExpenses
};
