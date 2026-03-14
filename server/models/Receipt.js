const mongoose = require('mongoose');

const receiptSchema = new mongoose.Schema({
    receipt_number: {
        type: String,
        required: true,
        unique: true,
    },
    customer_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true,
    },
    payment_id: {
        type: mongoose.Schema.Types.ObjectId, // References ChitPayment or LoanPayment etc.
        required: true,
    },
    printed: {
        type: Boolean,
        default: false,
    },
    printed_at: {
        type: Date,
    }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const Receipt = mongoose.model('Receipt', receiptSchema);
module.exports = Receipt;
