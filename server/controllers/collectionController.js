const Collection = require('../models/Collection');

// @desc    Record a general collection
// @route   POST /api/collections
// @access  Private
const createCollection = async (req, res) => {
    try {
        const { customer_id, amount, collection_type, reference_id, payment_method } = req.body;

        const receipt_number = `REC-${collection_type.toUpperCase()}-${Date.now()}`;

        const collection = await Collection.create({
            customer_id,
            agent_id: req.user._id,
            amount,
            collection_type,
            reference_id,
            payment_method,
            receipt_number
        });

        // Trigger socket.io event for realtime updates
        // Assuming we have access to io instance globally or passed directly here
        // global.io?.emit('new_collection', collection);

        res.status(201).json(collection);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all collections
// @route   GET /api/collections
// @access  Private
const getCollections = async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'agent') {
            query.agent_id = req.user._id;
        }

        const collections = await Collection.find(query).populate('customer_id', 'name phone').populate('agent_id', 'name');
        res.json(collections);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get collections for today
// @route   GET /api/collections/today
// @access  Private
const getCollectionsToday = async (req, res) => {
    try {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        let query = { collection_date: { $gte: startOfToday } };
        if (req.user.role === 'agent') {
            query.agent_id = req.user._id;
        }

        const collections = await Collection.find(query).populate('customer_id', 'name phone').populate('agent_id', 'name');
        res.json(collections);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createCollection,
    getCollections,
    getCollectionsToday
};
