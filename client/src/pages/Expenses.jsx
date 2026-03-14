import React, { useState, useEffect } from 'react';
import { Search, Plus, Calendar, X } from 'lucide-react';
import { getExpenses, createExpense } from '../services/api';

const Expenses = () => {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newExpense, setNewExpense] = useState({
        expense_title: '', amount: '', category: 'office', description: '', expense_date: ''
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const loadExpenses = async () => {
            try {
                const response = await getExpenses();
                setExpenses(response.data);
            } catch (err) {
                console.error("Failed to load expenses", err);
            } finally {
                setLoading(false);
            }
        };
        loadExpenses();
    }, []);

    const handleCreateExpense = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...newExpense,
                amount: Number(newExpense.amount),
            };
            const response = await createExpense(payload);
            setExpenses([response.data, ...expenses]);
            setIsAddModalOpen(false);
            setNewExpense({ expense_title: '', amount: '', category: 'office', description: '', expense_date: '' });
        } catch (error) {
            console.error("Failed to record expense", error);
            alert(error.response?.data?.message || "Error recording expense");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Expenses</h1>
                    <p className="text-slate-500 mt-1">Track and manage office & operational expenses.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg shadow-sm hover:bg-primary-700 transition-colors font-medium"
                >
                    <Plus size={18} />
                    <span>Add Expense</span>
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between gap-4">
                    <div className="relative w-full sm:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search expenses..."
                            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                <th className="p-4 font-medium">Date</th>
                                <th className="p-4 font-medium">Category</th>
                                <th className="p-4 font-medium">Description</th>
                                <th className="p-4 font-medium text-right">Amount</th>
                                <th className="p-4 font-medium">Voucher No</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-500">Loading expenses...</td></tr>
                            ) : expenses.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-500">No expenses recorded yet.</td></tr>
                            ) : expenses.map((expense) => (
                                <tr key={expense._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4 text-sm text-slate-900 border-none">
                                        <div className="flex items-center gap-2">
                                            <Calendar size={14} className="text-slate-400" />
                                            {new Date(expense.expense_date).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="p-4 border-none">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                                            {expense.category?.toUpperCase() || '-'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-slate-900 border-none">
                                        <span className="font-medium">{expense.expense_title}</span>
                                        {expense.description && <span className="block text-xs text-slate-500 mt-0.5">{expense.description}</span>}
                                    </td>
                                    <td className="p-4 text-sm font-bold text-slate-900 text-right border-none">₹{expense.amount?.toLocaleString() || 0}</td>
                                    <td className="p-4 text-sm text-slate-500 border-none">{expense.voucher_number || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Expense Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md my-8">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white rounded-t-2xl z-10">
                            <h2 className="text-lg font-bold text-slate-900">Record New Expense</h2>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateExpense} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Expense Title</label>
                                <input required type="text" value={newExpense.expense_title} onChange={(e) => setNewExpense({ ...newExpense, expense_title: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. Electricity Bill" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Amount (₹)</label>
                                    <input required type="number" value={newExpense.amount} onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. 1500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                                    <input required type="date" value={newExpense.expense_date} onChange={(e) => setNewExpense({ ...newExpense, expense_date: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                                <select required value={newExpense.category} onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white">
                                    <option value="office">Office/Rent</option>
                                    <option value="travel">Travel/Fuel</option>
                                    <option value="salary">Salary</option>
                                    <option value="marketing">Marketing</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
                                <textarea value={newExpense.description} onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" rows="2" placeholder="Brief details about the expense..."></textarea>
                            </div>

                            <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors font-medium">Cancel</button>
                                <button type="submit" disabled={saving} className="px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors font-medium disabled:opacity-50">
                                    {saving ? 'Recording...' : 'Record Expense'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Expenses;
