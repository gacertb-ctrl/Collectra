const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
    company_name: {
        type: String,
        default: 'Collectra',
    },
    logo: {
        type: String, // URL/Path to logo
    },
    printer_name: {
        type: String, // Thermal printer config
    },
    whatsapp_api: {
        type: String,
    },
    sms_api: {
        type: String,
    },
    telegram_bot: {
        type: String,
    }
}, { timestamps: { updatedAt: 'updated_at' } });

const Setting = mongoose.model('Setting', settingSchema);
module.exports = Setting;
