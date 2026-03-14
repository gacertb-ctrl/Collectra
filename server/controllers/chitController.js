const ChitGroup = require('../models/ChitGroup');
const ChitMember = require('../models/ChitMember');
const ChitPayment = require('../models/ChitPayment');
const ChitPayout = require('../models/ChitPayout');

// @desc    Create a new chit group
// @route   POST /api/chits
// @access  Private (Admin/Branch Admin)
const createChitGroup = async (req, res) => {
    try {
        const { group_name, chit_value, total_members, installments, duration_months, start_date } = req.body;

        if (!installments || !Array.isArray(installments) || installments.length !== duration_months) {
            return res.status(400).json({ message: 'Must provide an installment schedule for every month of the duration' });
        }

        const chitGroupData = {
            group_name,
            chit_value,
            total_members,
            installments,
            duration_months,
            start_date,
        };

        if (req.user.branch_id) {
            chitGroupData.branch_id = req.user.branch_id;
        }

        const chitGroup = await ChitGroup.create(chitGroupData);

        res.status(201).json(chitGroup);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all chit groups
// @route   GET /api/chits
// @access  Private
const getChitGroups = async (req, res) => {
    try {
        let query = {};
        if (req.user.role !== 'admin' && req.user.branch_id) {
            query.branch_id = req.user.branch_id;
        }
        const chitGroups = await ChitGroup.find(query);
        res.json(chitGroups);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single chit group details (Ledger/Members)
// @route   GET /api/chits/:id
// @access  Private
const getChitDetails = async (req, res) => {
    try {
        const chit_group_id = req.params.id;

        const group = await ChitGroup.findById(chit_group_id);
        if (!group) return res.status(404).json({ message: 'Chit group not found' });

        const members = await ChitMember.find({ chit_group_id }).populate('customer_id', 'name phone customer_code');
        const payouts = await ChitPayout.find({ chit_group_id }).populate('customer_id', 'name');
        const payments = await ChitPayment.find({ chit_group_id })
            .populate('customer_id', 'name')
            .sort({ payment_date: -1 })
            .limit(50); // Just recent 50 for the ledger view

        res.json({
            group,
            members,
            payouts,
            payments
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add member to chit group
// @route   POST /api/chits/:id/add-member
// @access  Private
const addMemberToChit = async (req, res) => {
    try {
        const { customer_id, member_number } = req.body;
        const chit_group_id = req.params.id;

        const group = await ChitGroup.findById(chit_group_id);
        if (!group) {
            return res.status(404).json({ message: 'Chit group not found' });
        }

        const currentMembersCount = await ChitMember.countDocuments({ chit_group_id });
        if (currentMembersCount >= group.total_members) {
            return res.status(400).json({ message: 'Chit group is already full' });
        }

        const member = await ChitMember.create({
            chit_group_id,
            customer_id,
            member_number
        });

        res.status(201).json(member);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Make chit payment
// @route   POST /api/chits/payment
// @access  Private
const makeChitPayment = async (req, res) => {
    try {
        const { chit_group_id, customer_id, installment_number, amount, payment_method } = req.body;

        const group = await ChitGroup.findById(chit_group_id);
        if (!group) return res.status(404).json({ message: 'Chit group not found' });

        const installmentData = group.installments.find(i => Number(i.month) === Number(installment_number));
        if (!installmentData) {
            return res.status(400).json({ message: 'Invalid installment month' });
        }

        if (Number(amount) !== Number(installmentData.amount)) {
            return res.status(400).json({ message: `Payment amount (₹${amount}) must precisely match the scheduled installment amount for month ${installment_number} (₹${installmentData.amount})` });
        }

        // Generate a simple receipt number (in production, use a more robust generator)
        const receipt_number = `REC-CHIT-${Date.now()}`;

        const payment = await ChitPayment.create({
            chit_group_id,
            customer_id,
            installment_number,
            amount,
            payment_method,
            collected_by: req.user._id,
            receipt_number
        });

        res.status(201).json(payment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Process chit payout
// @route   POST /api/chits/payout
// @access  Private (Admin/Branch Admin)
const processChitPayout = async (req, res) => {
    try {
        const { chit_group_id, customer_id, payout_month, payout_amount, notes } = req.body;

        const group = await ChitGroup.findById(chit_group_id);
        if (!group) return res.status(404).json({ message: 'Chit group not found' });

        const member = await ChitMember.findOne({ chit_group_id, customer_id });
        if (!member) return res.status(404).json({ message: 'Member not found in this group' });

        if (member.payout_received) {
            return res.status(400).json({ message: 'Member has already received a payout for this group' });
        }

        const existingMonthPayout = await ChitPayout.findOne({ chit_group_id, payout_month });
        if (existingMonthPayout) {
            return res.status(400).json({ message: `A payout has already been processed for month ${payout_month} in this group` });
        }

        const payout = await ChitPayout.create({
            chit_group_id,
            customer_id,
            payout_month,
            payout_amount,
            approved_by: req.user._id,
            notes
        });

        member.payout_received = true;
        member.payout_month = payout_month;
        if (Number(payout_month) === Number(group.duration_months)) {
            // Check if group is fully complete (this is pseudo logic just for the member)
            member.status = 'completed';
        }
        await member.save();

        res.status(201).json(payout);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createChitGroup,
    getChitGroups,
    getChitDetails,
    addMemberToChit,
    makeChitPayment,
    processChitPayout
};
