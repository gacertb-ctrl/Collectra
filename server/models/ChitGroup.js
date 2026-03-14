const mongoose = require('mongoose');

const chitGroupSchema = new mongoose.Schema({
    group_name: {
        type: String,
        required: true,
    },
    chit_value: {
        type: Number,
        required: true,
    },
    total_members: {
        type: Number,
        required: true,
    },
    installments: [{
        month: {
            type: Number,
            required: true
        },
        amount: {
            type: Number,
            required: true
        }
    }],
    duration_months: {
        type: Number,
        required: true,
    },
    start_date: {
        type: Date,
        required: true,
    },
    status: {
        type: String,
        enum: ['upcoming', 'active', 'completed'],
        default: 'upcoming',
    },
    branch_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Branch',
    }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const ChitGroup = mongoose.model('ChitGroup', chitGroupSchema);
module.exports = ChitGroup;
