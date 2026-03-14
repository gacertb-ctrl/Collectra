const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema({
    customer_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true,
    },
    agent_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    collection_type: {
        type: String,
        enum: ['chit', 'loan', 'other'],
        required: true,
    },
    reference_id: {
        type: mongoose.Schema.Types.ObjectId, // Could be chit_payment_id or loan_payment_id
    },
    payment_method: {
        type: String,
        enum: ['cash', 'upi', 'bank_transfer', 'cheque'],
        default: 'cash',
    },
    receipt_number: {
        type: String,
        required: true,
        unique: true,
    },
    collection_date: {
        type: Date,
        default: Date.now,
    }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const Collection = mongoose.model('Collection', collectionSchema);
module.exports = Collection;
