const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
    customer_code: {
        type: String,
        required: true,
        unique: true,
    },
    name: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: true,
    },
    address: {
        type: String,
        required: true,
    },
    aadhaar_number: {
        type: String,
    },
    photo: {
        type: String, // URL/Path to photo
    },
    id_proof: {
        type: String, // URL/Path to id proof
    },
    assigned_agent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    branch_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Branch',
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'defaulter'],
        default: 'active',
    }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const Customer = mongoose.model('Customer', customerSchema);
module.exports = Customer;
