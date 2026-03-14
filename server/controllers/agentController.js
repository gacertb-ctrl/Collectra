const User = require('../models/User');

// @desc    Get all agents
// @route   GET /api/agents
// @access  Private (Admin/Branch Admin)
const getAgents = async (req, res) => {
    try {
        let query = { role: 'agent' };
        if (req.user.role !== 'admin' && req.user.branch_id) {
            query.branch_id = req.user.branch_id;
        }
        const agents = await User.find(query).select('-password');
        res.json(agents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get agent by ID
// @route   GET /api/agents/:id
// @access  Private (Admin/Branch Admin)
const getAgentById = async (req, res) => {
    try {
        const agent = await User.findOne({ _id: req.params.id, role: 'agent' }).select('-password');
        if (agent) {
            res.json(agent);
        } else {
            res.status(404).json({ message: 'Agent not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new agent
// @route   POST /api/agents
// @access  Private (Admin/Branch Admin)
const createAgent = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const agentData = {
            name,
            email,
            phone,
            password,
            role: 'agent'
        };

        if (req.user.branch_id) {
            agentData.branch_id = req.user.branch_id;
        }

        const agent = await User.create(agentData);

        res.status(201).json({
            _id: agent._id,
            name: agent.name,
            email: agent.email,
            role: agent.role,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update agent
// @route   PUT /api/agents/:id
// @access  Private (Admin/Branch Admin)
const updateAgent = async (req, res) => {
    try {
        const agent = await User.findOne({ _id: req.params.id, role: 'agent' });
        if (!agent) {
            return res.status(404).json({ message: 'Agent not found' });
        }

        agent.name = req.body.name || agent.name;
        agent.email = req.body.email || agent.email;
        agent.phone = req.body.phone || agent.phone;

        if (req.body.password) {
            agent.password = req.body.password;
        }

        const updatedAgent = await agent.save();

        res.json({
            _id: updatedAgent._id,
            name: updatedAgent.name,
            email: updatedAgent.email,
            phone: updatedAgent.phone,
            role: updatedAgent.role,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete agent
// @route   DELETE /api/agents/:id
// @access  Private (Admin/Branch Admin)
const deleteAgent = async (req, res) => {
    try {
        const agent = await User.findOne({ _id: req.params.id, role: 'agent' });
        if (!agent) {
            return res.status(404).json({ message: 'Agent not found' });
        }

        await User.deleteOne({ _id: req.params.id });
        res.json({ message: 'Agent removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAgents,
    getAgentById,
    createAgent,
    updateAgent,
    deleteAgent
};
