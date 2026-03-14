import React, { useState, useEffect } from 'react';
import { Plus, X, Edit, Trash2 } from 'lucide-react';
import { getAgents, createAgent, updateAgent, deleteAgent } from '../services/api';

const Agents = () => {
    const [agents, setAgents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newAgent, setNewAgent] = useState({
        name: '', email: '', phone: '', password: ''
    });
    const [saving, setSaving] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingAgent, setEditingAgent] = useState(null);

    useEffect(() => {
        const loadAgents = async () => {
            try {
                const response = await getAgents();
                setAgents(response.data);
            } catch (err) {
                console.error("Failed to load agents", err);
            } finally {
                setLoading(false);
            }
        };
        loadAgents();
    }, []);

    const handleCreateAgent = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await createAgent(newAgent);
            setAgents([...agents, response.data]);
            setIsAddModalOpen(false);
            setNewAgent({ name: '', email: '', phone: '', password: '' });
        } catch (error) {
            console.error("Failed to create agent", error);
            alert(error.response?.data?.message || "Error creating agent");
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateAgent = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await updateAgent(editingAgent._id, editingAgent);
            setAgents(agents.map(a => a._id === editingAgent._id ? response.data : a));
            setIsEditModalOpen(false);
            setEditingAgent(null);
        } catch (error) {
            console.error("Failed to update agent", error);
            alert(error.response?.data?.message || "Error updating agent");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAgent = async (id) => {
        if (!window.confirm("Are you sure you want to delete this agent? This action cannot be undone.")) return;
        try {
            await deleteAgent(id);
            setAgents(agents.filter(a => a._id !== id));
        } catch (error) {
            console.error("Failed to delete agent", error);
            alert("Error deleting agent");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Agents Overview</h1>
                    <p className="text-slate-500 mt-1">Monitor all assigned field collection agents.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg shadow-sm hover:bg-primary-700 transition-colors font-medium"
                >
                    <Plus size={18} />
                    <span>New Agent</span>
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                <th className="p-4 font-medium">Agent Name</th>
                                <th className="p-4 font-medium">Email</th>
                                <th className="p-4 font-medium">Branch</th>
                                <th className="p-4 font-medium">Role</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="4" className="p-8 text-center text-slate-500">Retrieving agents roster...</td></tr>
                            ) : agents.length === 0 ? (
                                <tr><td colSpan="4" className="p-8 text-center text-slate-500">No agents found in system.</td></tr>
                            ) : agents.map((agent) => (
                                <tr key={agent._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">
                                                {agent.name?.charAt(0) || 'A'}
                                            </div>
                                            <span className="text-sm font-medium text-slate-900">{agent.name}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-slate-600 border-none">{agent.email}</td>
                                    <td className="p-4 text-sm text-slate-600 border-none">{agent.branch?.name || 'Main Branch'}</td>
                                    <td className="p-4 border-none">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                            {agent.role?.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right flex justify-end gap-2 border-none">
                                        <button onClick={() => { setEditingAgent({ ...agent, password: '' }); setIsEditModalOpen(true); }} className="p-1.5 text-slate-400 hover:text-blue-600 rounded bg-slate-50 hover:bg-blue-50 transition-colors">
                                            <Edit size={16} />
                                        </button>
                                        <button onClick={() => handleDeleteAgent(agent._id)} className="p-1.5 text-slate-400 hover:text-red-600 rounded bg-slate-50 hover:bg-red-50 transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Agent Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md my-8">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white rounded-t-2xl z-10">
                            <h2 className="text-lg font-bold text-slate-900">Add New Agent</h2>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateAgent} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                <input required type="text" value={newAgent.name} onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. Rahul Sharma" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                                <input required type="email" value={newAgent.email} onChange={(e) => setNewAgent({ ...newAgent, email: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. rahul@example.com" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                                <input required type="tel" value={newAgent.phone} onChange={(e) => setNewAgent({ ...newAgent, phone: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. +91 9876543210" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                                <input required type="password" value={newAgent.password} onChange={(e) => setNewAgent({ ...newAgent, password: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="Set a temporary password" />
                            </div>

                            <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors font-medium">Cancel</button>
                                <button type="submit" disabled={saving} className="px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors font-medium disabled:opacity-50">
                                    {saving ? 'Creating...' : 'Create Agent'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Agent Modal */}
            {isEditModalOpen && editingAgent && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md my-8">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white rounded-t-2xl z-10">
                            <h2 className="text-lg font-bold text-slate-900">Edit Agent</h2>
                            <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleUpdateAgent} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                <input required type="text" value={editingAgent.name} onChange={(e) => setEditingAgent({ ...editingAgent, name: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                                <input required type="email" value={editingAgent.email} onChange={(e) => setEditingAgent({ ...editingAgent, email: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                                <input required type="tel" value={editingAgent.phone} onChange={(e) => setEditingAgent({ ...editingAgent, phone: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">New Password (Optional)</label>
                                <input type="password" value={editingAgent.password} onChange={(e) => setEditingAgent({ ...editingAgent, password: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="Type to reset password" />
                            </div>

                            <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors font-medium">Cancel</button>
                                <button type="submit" disabled={saving} className="px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors font-medium disabled:opacity-50">
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Agents;
