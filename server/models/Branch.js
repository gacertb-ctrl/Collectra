const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema({
    branch_name: {
        type: String,
        required: true,
    },
    address: {
        type: String,
        required: true,
    },
    city: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: true,
    },
    manager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const Branch = mongoose.model('Branch', branchSchema);
module.exports = Branch;
