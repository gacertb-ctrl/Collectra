import React, { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import { getLoans, createLoan, getCustomers } from '../services/api';

const Loans = () => {
    const [loans, setLoans] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newLoan, setNewLoan] = useState({
        customer_id: '', loan_amount: '', interest_rate: '',
        duration_months: '', emi_amount: '', start_date: ''
    });
    const [saving, setSaving] = useState(false);

    const loadData = async () => {
        try {
            const [loansRes, customersRes] = await Promise.all([
                getLoans(), getCustomers()
            ]);
            setLoans(loansRes.data);
            setCustomers(customersRes.data);
        } catch (err) {
            console.error("Failed to load data", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Auto calculate EMI when inputs change
    useEffect(() => {
        if (newLoan.loan_amount && newLoan.interest_rate && newLoan.duration_months) {
            const principal = Number(newLoan.loan_amount);
            const ratePerMonth = Number(newLoan.interest_rate) / 12 / 100;
            const months = Number(newLoan.duration_months);

            if (ratePerMonth > 0) {
                // EMI formula: P x R x (1+R)^N / [(1+R)^N-1]
                const emi = (principal * ratePerMonth * Math.pow(1 + ratePerMonth, months)) / (Math.pow(1 + ratePerMonth, months) - 1);
                setNewLoan(prev => ({ ...prev, emi_amount: Math.round(emi).toString() }));
            } else {
                const emi = principal / months;
                setNewLoan(prev => ({ ...prev, emi_amount: Math.round(emi).toString() }));
            }
        }
    }, [newLoan.loan_amount, newLoan.interest_rate, newLoan.duration_months]);

    const handleCreateLoan = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...newLoan,
                loan_amount: Number(newLoan.loan_amount),
                interest_rate: Number(newLoan.interest_rate),
                duration_months: Number(newLoan.duration_months),
                emi_amount: Number(newLoan.emi_amount)
            };
            await createLoan(payload);
            await loadData();
            setIsAddModalOpen(false);
            setNewLoan({ customer_id: '', loan_amount: '', interest_rate: '', duration_months: '', emi_amount: '', start_date: '' });
        } catch (error) {
            console.error("Failed to issue loan", error);
            alert(error.response?.data?.message || "Error issuing loan");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Loans Directory</h1>
                    <p className="text-slate-500 mt-1">Manage all active and past consumer loans.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg shadow-sm hover:bg-primary-700 transition-colors font-medium"
                >
                    <Plus size={18} />
                    <span>New Loan Issue</span>
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                <th className="p-4 font-medium">Loan No</th>
                                <th className="p-4 font-medium">Customer</th>
                                <th className="p-4 font-medium text-right">Principal</th>
                                <th className="p-4 font-medium text-right">Balance</th>
                                <th className="p-4 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-500">Loading loans data...</td></tr>
                            ) : loans.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-500">No active loans found. Create a new loan to start managing.</td></tr>
                            ) : loans.map((loan) => (
                                <tr key={loan._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4 text-sm font-medium text-slate-900 border-none">{loan.loan_number}</td>
                                    <td className="p-4 border-none text-sm font-medium text-slate-700">
                                        {loan.customer_id?.name || 'Unknown Customer'}
                                    </td>
                                    <td className="p-4 text-sm text-slate-600 border-none text-right">₹{loan.loan_amount?.toLocaleString() || 0}</td>
                                    <td className="p-4 text-sm font-bold text-slate-900 border-none text-right">₹{loan.balance_amount?.toLocaleString() || 0}</td>
                                    <td className="p-4 border-none">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${loan.status === 'active' ? 'bg-green-100 text-green-800' :
                                            loan.status === 'closed' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
                                            }`}>
                                            {String(loan.status).toUpperCase()}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Loan Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg my-8">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white rounded-t-2xl z-10">
                            <h2 className="text-lg font-bold text-slate-900">Issue New Loan</h2>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateLoan} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Select Customer</label>
                                <select required value={newLoan.customer_id} onChange={(e) => setNewLoan({ ...newLoan, customer_id: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white">
                                    <option value="" disabled>Choose a customer</option>
                                    {customers.map(c => <option key={c._id} value={c._id}>{c.name} ({c.customer_code || c.phone})</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Loan Amount (₹)</label>
                                    <input required type="number" value={newLoan.loan_amount} onChange={(e) => setNewLoan({ ...newLoan, loan_amount: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. 50000" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Interest Rate (%)</label>
                                    <input required type="number" value={newLoan.interest_rate} onChange={(e) => setNewLoan({ ...newLoan, interest_rate: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. 12" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Duration (Months)</label>
                                    <input required type="number" value={newLoan.duration_months} onChange={(e) => setNewLoan({ ...newLoan, duration_months: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. 12" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">EMI Amount (₹) [Auto-calculated]</label>
                                    <input required type="number" value={newLoan.emi_amount} onChange={(e) => setNewLoan({ ...newLoan, emi_amount: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-slate-50" placeholder="e.g. 4600" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                                <input required type="date" value={newLoan.start_date} onChange={(e) => setNewLoan({ ...newLoan, start_date: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" />
                            </div>

                            <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors font-medium">Cancel</button>
                                <button type="submit" disabled={saving || customers.length === 0} className="px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors font-medium disabled:opacity-50">
                                    {saving ? 'Issuing...' : 'Issue Loan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Loans;
