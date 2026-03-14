import React, { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import { getCollections, createCollection, getCustomers } from '../services/api';

const Collections = () => {
    const [collections, setCollections] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newCollection, setNewCollection] = useState({
        customer_id: '', amount: '', collection_type: 'loan', payment_method: 'cash'
    });
    const [saving, setSaving] = useState(false);

    const loadData = async () => {
        try {
            const [collRes, custRes] = await Promise.all([
                getCollections(), getCustomers()
            ]);
            setCollections(collRes.data);
            setCustomers(custRes.data);
        } catch (err) {
            console.error("Failed to load data", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleCreateCollection = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...newCollection,
                amount: Number(newCollection.amount),
            };
            await createCollection(payload);
            await loadData();
            setIsAddModalOpen(false);
            setNewCollection({ customer_id: '', amount: '', collection_type: 'loan', payment_method: 'cash' });
        } catch (error) {
            console.error("Failed to record collection", error);
            alert(error.response?.data?.message || "Error recording collection");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Collections Log</h1>
                    <p className="text-slate-500 mt-1">Review all daily incoming collections and receipts.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg shadow-sm hover:bg-primary-700 transition-colors font-medium"
                >
                    <Plus size={18} />
                    <span>Log Collection</span>
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                <th className="p-4 font-medium">Receipt No</th>
                                <th className="p-4 font-medium">Type</th>
                                <th className="p-4 font-medium text-right">Amount Raw</th>
                                <th className="p-4 font-medium">Customer</th>
                                <th className="p-4 font-medium">Agent</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-500">Retrieving collections list...</td></tr>
                            ) : collections.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-500">No collections recorded yet.</td></tr>
                            ) : collections.map((coll) => (
                                <tr key={coll._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4 text-sm font-medium text-slate-900 border-none">{coll.receipt_number}</td>
                                    <td className="p-4 border-none text-sm text-slate-600">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                                            {String(coll.collection_type || coll.type || 'other').toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm font-bold text-green-600 border-none text-right">+ ₹{coll.amount?.toLocaleString() || 0}</td>
                                    <td className="p-4 text-sm text-slate-700 border-none">{coll.customer_id?.name || coll.customer?.name || 'Unknown'}</td>
                                    <td className="p-4 text-sm text-slate-500 border-none">{coll.agent_id?.name || coll.agent?.name || 'Self'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Collection Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg my-8">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white rounded-t-2xl z-10">
                            <h2 className="text-lg font-bold text-slate-900">Record New Collection</h2>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateCollection} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Select Customer</label>
                                <select required value={newCollection.customer_id} onChange={(e) => setNewCollection({ ...newCollection, customer_id: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white">
                                    <option value="" disabled>Choose a customer</option>
                                    {customers.map(c => <option key={c._id} value={c._id}>{c.name} ({c.customer_code || c.phone})</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Amount (₹)</label>
                                <input required type="number" value={newCollection.amount} onChange={(e) => setNewCollection({ ...newCollection, amount: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. 5000" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Payment For</label>
                                    <select required value={newCollection.collection_type} onChange={(e) => setNewCollection({ ...newCollection, collection_type: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white">
                                        <option value="loan">Loan EMI</option>
                                        <option value="chit">Chit Installment</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Payment Method</label>
                                    <select required value={newCollection.payment_method} onChange={(e) => setNewCollection({ ...newCollection, payment_method: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white">
                                        <option value="cash">Cash</option>
                                        <option value="upi">UPI</option>
                                        <option value="bank_transfer">Bank Transfer</option>
                                        <option value="cheque">Cheque</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors font-medium">Cancel</button>
                                <button type="submit" disabled={saving || customers.length === 0} className="px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors font-medium disabled:opacity-50">
                                    {saving ? 'Recording...' : 'Record Collection'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Collections;
