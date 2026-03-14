const mongoose = require('mongoose');

const chitPaymentSchema = new mongoose.Schema({
    chit_group_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ChitGroup',
        required: true,
    },
    customer_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true,
    },
    installment_number: {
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
    payment_method: {
        type: String,
        enum: ['cash', 'upi', 'bank_transfer', 'cheque'],
        default: 'cash',
    },
    collected_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    receipt_number: {
        type: String,
        required: true,
        unique: true,
    }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Ensure a customer cannot pay the same installment twice for the same group
chitPaymentSchema.index({ chit_group_id: 1, customer_id: 1, installment_number: 1 }, { unique: true });

const ChitPayment = mongoose.model('ChitPayment', chitPaymentSchema);
module.exports = ChitPayment;
