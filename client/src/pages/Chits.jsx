import React, { useState, useEffect } from 'react';
import { Search, Plus, Calendar, Users, Wallet, X } from 'lucide-react';
import { getChits, createChit } from '../services/api';
import ChitLedgerModal from '../components/ChitLedgerModal';

const Chits = () => {
    const [chits, setChits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newChit, setNewChit] = useState({
        name: '', total_value: '', total_members: '', duration_months: '', start_date: ''
    });
    const [installments, setInstallments] = useState([]);
    const [saving, setSaving] = useState(false);
    const [filterStatus, setFilterStatus] = useState('active');
    const [selectedChit, setSelectedChit] = useState(null);

    const filteredChits = chits.filter(c => c.status === filterStatus);

    useEffect(() => {
        const loadChits = async () => {
            try {
                const response = await getChits();
                setChits(response.data);
            } catch (err) {
                console.error("Failed to load chits", err);
            } finally {
                setLoading(false);
            }
        };
        loadChits();
    }, []);

    // Auto calculate baseline installment when total value or duration changes
    useEffect(() => {
        if (newChit.total_value && newChit.duration_months) {
            const total = Number(newChit.total_value);
            const months = Number(newChit.duration_months);
            if (months > 0) {
                const baseline = Math.round(total / months);
                const newInstallments = Array.from({ length: months }, (_, i) => ({
                    month: i + 1,
                    amount: baseline
                }));
                // Only overwrite if the array length changed to avoid breaking user edits
                if (installments.length !== months) {
                    setInstallments(newInstallments);
                }
            }
        }
    }, [newChit.total_value, newChit.duration_months, installments.length]);

    const handleInstallmentChange = (index, value) => {
        const newArr = [...installments];
        newArr[index].amount = Number(value);
        setInstallments(newArr);
    };

    const handleCreateChit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                group_name: newChit.name,
                chit_value: Number(newChit.total_value),
                total_members: Number(newChit.total_members),
                installments: installments, // Send the variable schedule array
                duration_months: Number(newChit.duration_months),
                start_date: newChit.start_date
            };
            const response = await createChit(payload);
            setChits([...chits, response.data]);
            setIsAddModalOpen(false);
            setNewChit({ name: '', total_value: '', total_members: '', duration_months: '', start_date: '' });
            setInstallments([]);
        } catch (error) {
            console.error("Failed to create chit group", error);
            alert(error.response?.data?.message || "Error creating chit group");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Chit Groups</h1>
                    <p className="text-slate-500 mt-1">Create and manage your chit funds.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg shadow-sm hover:bg-primary-700 transition-colors font-medium">
                    <Plus size={18} />
                    <span>New Chit Group</span>
                </button>
            </div>

            <div className="flex gap-4 border-b border-slate-200">
                <button onClick={() => setFilterStatus('active')} className={`pb-2 border-b-2 font-medium px-1 transition-colors ${filterStatus === 'active' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Active</button>
                <button onClick={() => setFilterStatus('upcoming')} className={`pb-2 border-b-2 font-medium px-1 transition-colors ${filterStatus === 'upcoming' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Upcoming</button>
                <button onClick={() => setFilterStatus('completed')} className={`pb-2 border-b-2 font-medium px-1 transition-colors ${filterStatus === 'completed' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Completed</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {loading ? (
                    <div className="col-span-full p-8 text-center text-slate-500">Loading chit groups...</div>
                ) : filteredChits.length === 0 ? (
                    <div className="col-span-full p-8 text-center text-slate-500 bg-white rounded-2xl shadow-sm border border-slate-100">No {filterStatus} chit groups found.</div>
                ) : filteredChits.map((chit) => (
                    <div key={chit._id || chit.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow overflow-hidden flex flex-col">
                        <div className="p-5 border-b border-slate-50 flex justify-between items-start bg-slate-50/50">
                            <div>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold mb-2 ${chit.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                    }`}>
                                    {String(chit.status).toUpperCase()}
                                </span>
                                <h3 className="font-bold text-lg text-slate-900">{chit.group_name || chit.name}</h3>
                            </div>
                        </div>

                        <div className="p-5 space-y-4 flex-1">
                            <div className="flex justify-between items-center text-sm">
                                <div className="flex items-center gap-2 text-slate-500">
                                    <Wallet size={16} /> Chit Value
                                </div>
                                <span className="font-bold text-slate-900 text-lg">₹{(chit.chit_value || chit.total_value || chit.value || 0).toLocaleString()}</span>
                            </div>

                            <div className="flex justify-between items-center text-sm">
                                <div className="flex items-center gap-2 text-slate-500">
                                    <Calendar size={16} /> Installment
                                </div>
                                <span className="font-medium text-slate-700">₹{(chit.monthly_installment || chit.installment_amount || chit.installment || 0).toLocaleString()} / mo</span>
                            </div>

                            <div className="flex justify-between items-center text-sm">
                                <div className="flex items-center gap-2 text-slate-500">
                                    <Users size={16} /> Members
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-primary-500 rounded-full" style={{ width: `${chit.status === 'active' ? 100 : 0}%` }}></div>
                                    </div>
                                    <span className="font-medium text-slate-700">{chit.members_count || 0}/{chit.total_members || chit.members}</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between gap-2">
                            <button onClick={() => alert('Editing Chit Group details... (Feature coming soon)')} className="flex-1 text-center text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
                                Edit Details
                            </button>
                            <span className="w-px bg-slate-200"></span>
                            <button onClick={() => setSelectedChit(chit)} className="flex-1 text-center text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors">
                                Actions & Ledger
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Add Chit Group Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg my-8">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white rounded-t-2xl z-10">
                            <h2 className="text-lg font-bold text-slate-900">Create New Chit Group</h2>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateChit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Group Name</label>
                                <input required type="text" value={newChit.name} onChange={(e) => setNewChit({ ...newChit, name: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. Diwali Dhamaka 2024" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Total Value (₹)</label>
                                    <input required type="number" value={newChit.total_value} onChange={(e) => setNewChit({ ...newChit, total_value: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="100000" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Total Members</label>
                                    <input required type="number" value={newChit.total_members} onChange={(e) => setNewChit({ ...newChit, total_members: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="20" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Duration (Months)</label>
                                    <input required type="number" value={newChit.duration_months} onChange={(e) => setNewChit({ ...newChit, duration_months: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="20" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                                    <input required type="date" value={newChit.start_date} onChange={(e) => setNewChit({ ...newChit, start_date: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" />
                                </div>
                            </div>

                            {installments.length > 0 && (
                                <div className="mt-6 border border-slate-200 rounded-xl overflow-hidden">
                                    <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
                                        <h3 className="text-sm font-bold text-slate-800">Variable Installment Schedule</h3>
                                        <p className="text-xs text-slate-500">Edit individual months below if the contribution varies over time.</p>
                                    </div>
                                    <div className="max-h-60 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 bg-white">
                                        {installments.map((inst, idx) => (
                                            <div key={idx} className="flex flex-col gap-1">
                                                <label className="text-xs font-semibold text-slate-600">Month {inst.month}</label>
                                                <div className="relative">
                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
                                                    <input
                                                        required
                                                        type="number"
                                                        value={inst.amount}
                                                        onChange={(e) => handleInstallmentChange(idx, e.target.value)}
                                                        className="w-full pl-7 pr-3 py-1.5 border border-slate-300 rounded focus:ring-1 focus:ring-primary-500 text-sm"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex justify-between items-center">
                                        <span className="text-sm font-medium text-slate-600">Total Check:</span>
                                        <span className={`text-sm font-bold ${installments.reduce((acc, curr) => acc + curr.amount, 0) === Number(newChit.total_value) ? 'text-green-600' : 'text-amber-600'}`}>
                                            ₹{installments.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}
                                            {installments.reduce((acc, curr) => acc + curr.amount, 0) !== Number(newChit.total_value) && ` (Target: ₹${Number(newChit.total_value).toLocaleString()})`}
                                        </span>
                                    </div>
                                </div>
                            )}

                            <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors font-medium">Cancel</button>
                                <button type="submit" disabled={saving} className="px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors font-medium disabled:opacity-50">
                                    {saving ? 'Creating...' : 'Create Chit Group'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Render Ledger Modal if a chit is selected */}
            {selectedChit && (
                <ChitLedgerModal chitGroup={selectedChit} onClose={() => setSelectedChit(null)} />
            )}
        </div>
    );
};

export default Chits;
