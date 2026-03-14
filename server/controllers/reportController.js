const Collection = require('../models/Collection');
const ChitPayment = require('../models/ChitPayment');
const LoanPayment = require('../models/LoanPayment');
const Expense = require('../models/Expense');
const Customer = require('../models/Customer');
const ChitGroup = require('../models/ChitGroup');

// @desc    Get Daily Collection Report
// @route   GET /api/reports/daily-collection
// @access  Private (Admin/Branch Admin)
const getDailyCollection = async (req, res) => {
    try {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);

        const collectionsAggregation = await Collection.aggregate([
            {
                $match: {
                    collection_date: { $gte: startOfToday, $lte: endOfToday },
                }
            },
            {
                $group: {
                    _id: null,
                    totalAmount: { $sum: '$amount' }
                }
            }
        ]);

        const totalCollections = collectionsAggregation.length > 0 ? collectionsAggregation[0].totalAmount : 0;

        const agentPerformance = await Collection.aggregate([
            {
                $match: {
                    collection_date: { $gte: startOfToday, $lte: endOfToday },
                }
            },
            {
                $group: {
                    _id: '$agent_id',
                    totalCollected: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'agent'
                }
            },
            {
                $unwind: '$agent'
            },
            {
                $project: {
                    _id: '$agent.name',
                    totalCollected: 1,
                    count: 1
                }
            }
        ]);

        res.json({ totalCollections, agentPerformance });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Agent Performance Report
// @route   GET /api/reports/agent-performance
// @access  Private (Admin/Branch Admin)
const getAgentPerformance = async (req, res) => {
    try {
        const performance = await Collection.aggregate([
            {
                $group: {
                    _id: '$agent_id',
                    totalCollected: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'agent'
                }
            },
            {
                $unwind: '$agent'
            },
            {
                $project: {
                    agentName: '$agent.name',
                    totalCollected: 1,
                    count: 1
                }
            }
        ]);

        res.json(performance);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Dashboard Stats
// @route   GET /api/reports/dashboard
// @access  Private
const getDashboardStats = async (req, res) => {
    try {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);

        // Today's collections
        const todaysCollectionsAgg = await Collection.aggregate([
            { $match: { collection_date: { $gte: startOfToday, $lte: endOfToday } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const todayCollection = todaysCollectionsAgg.length > 0 ? todaysCollectionsAgg[0].total : 0;

        // Active customers and chits
        const activeCustomersCount = await Customer.countDocuments({ status: 'active' });
        const activeChitsCount = await ChitGroup.countDocuments({ status: 'active' });

        // Recent collections
        const recentCollections = await Collection.find()
            .sort({ collection_date: -1 })
            .limit(4)
            .populate('customer_id', 'name');

        res.json({
            todayCollection,
            activeCustomers: activeCustomersCount,
            activeChits: activeChitsCount,
            pendingDues: 0, // Placeholder
            recentCollections
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getDailyCollection,
    getAgentPerformance,
    getDashboardStats
};
