const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
    customer_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true,
    },
    loan_amount: {
        type: Number,
        required: true,
    },
    balance_amount: {
        type: Number,
        required: true,
    },
    interest_rate: {
        type: Number,
        required: true,
    },
    duration_months: {
        type: Number,
        required: true,
    },
    emi_amount: {
        type: Number,
        required: true,
    },
    start_date: {
        type: Date,
        required: true,
    },
    status: {
        type: String,
        enum: ['active', 'closed', 'defaulted'],
        default: 'active',
    }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const Loan = mongoose.model('Loan', loanSchema);
module.exports = Loan;
