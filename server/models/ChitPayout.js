const mongoose = require('mongoose');

const chitPayoutSchema = new mongoose.Schema({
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
    payout_month: {
        type: Number,
        required: true,
    },
    payout_amount: {
        type: Number,
        required: true,
    },
    payout_date: {
        type: Date,
        default: Date.now,
    },
    approved_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    notes: {
        type: String,
    }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Ensure only one payout per month per group
chitPayoutSchema.index({ chit_group_id: 1, payout_month: 1 }, { unique: true });

// Ensure a customer only gets one payout per group
chitPayoutSchema.index({ chit_group_id: 1, customer_id: 1 }, { unique: true });

const ChitPayout = mongoose.model('ChitPayout', chitPayoutSchema);
module.exports = ChitPayout;
