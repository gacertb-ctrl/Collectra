const mongoose = require('mongoose');

const loanPaymentSchema = new mongoose.Schema({
    loan_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Loan',
        required: true,
    },
    installment_no: {
        type: Number,
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    payment_date: {
        type: Date,
        default: Date.now,
    },
    collected_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    status: {
        type: String,
        enum: ['pending', 'paid', 'late'],
        default: 'paid',
    }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const LoanPayment = mongoose.model('LoanPayment', loanPaymentSchema);
module.exports = LoanPayment;
