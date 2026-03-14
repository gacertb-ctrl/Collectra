const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
    expense_title: {
        type: String,
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    category: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    expense_date: {
        type: Date,
        default: Date.now,
    },
    branch_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Branch',
    }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const Expense = mongoose.model('Expense', expenseSchema);
module.exports = Expense;
