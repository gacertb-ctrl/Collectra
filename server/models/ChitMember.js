const mongoose = require('mongoose');

const chitMemberSchema = new mongoose.Schema({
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
    member_number: {
        type: Number,
        required: true,
    },
    joined_date: {
        type: Date,
        default: Date.now,
    },
    payout_received: {
        type: Boolean,
        default: false,
    },
    payout_month: {
        type: Number,
        default: null,
    },
    status: {
        type: String,
        enum: ['active', 'dropped', 'completed'],
        default: 'active',
    }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Ensure a customer cannot be the same member number in the same group
chitMemberSchema.index({ chit_group_id: 1, member_number: 1 }, { unique: true });

const ChitMember = mongoose.model('ChitMember', chitMemberSchema);
module.exports = ChitMember;
