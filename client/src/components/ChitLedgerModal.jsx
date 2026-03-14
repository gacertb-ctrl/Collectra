import React, { useState, useEffect } from 'react';
import { X, Users, CreditCard, Gift, Loader, UserPlus, FileText } from 'lucide-react';
import { getChitDetails, addChitMember, makeChitPayment, processChitPayout, getCustomers } from '../services/api';

const ChitLedgerModal = ({ chitGroup, onClose }) => {
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('members');
    const [customers, setCustomers] = useState([]);

    // Forms state
    const [memberForm, setMemberForm] = useState({ customer_id: '', member_number: '' });
    const [paymentForm, setPaymentForm] = useState({ customer_id: '', installment_number: '', amount: '', payment_method: 'cash' });
    const [payoutForm, setPayoutForm] = useState({ customer_id: '', payout_month: '', payout_amount: '', notes: '' });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [chitRes, custRes] = await Promise.all([
                getChitDetails(chitGroup._id),
                getCustomers()
            ]);
            setDetails(chitRes.data);
            setCustomers(custRes.data);
            setPayoutForm(prev => ({ ...prev, payout_amount: chitGroup.chit_value }));
        } catch (error) {
            console.error("Failed to load details", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [chitGroup._id]);

    const handleAddMember = async (e) => {
        e.preventDefault();
        try {
            await addChitMember(chitGroup._id, memberForm);
            alert("Member added successfully");
            setMemberForm({ customer_id: '', member_number: '' });
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to add member");
        }
    };

    const handlePayment = async (e) => {
        e.preventDefault();
        try {
            await makeChitPayment({ chit_group_id: chitGroup._id, ...paymentForm });
            alert("Payment recorded successfully");
            setPaymentForm({ customer_id: '', installment_number: '', amount: '', payment_method: 'cash' });
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to record payment");
        }
    };

    const handlePayout = async (e) => {
        e.preventDefault();
        try {
            await processChitPayout({ chit_group_id: chitGroup._id, ...payoutForm });
            alert("Payout processed successfully");
            setPayoutForm({ customer_id: '', payout_month: '', payout_amount: chitGroup.chit_value, notes: '' });
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to process payout");
        }
    };

    if (loading || !details) return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl min-h-[500px] flex items-center justify-center">
                <Loader className="animate-spin text-primary-500" size={32} />
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl my-8 flex flex-col max-h-[90vh]">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white rounded-t-2xl shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">{chitGroup.group_name} - Ledger</h2>
                        <p className="text-sm text-slate-500">Value: ₹{chitGroup.chit_value?.toLocaleString()} • Members: {details.members.length}/{chitGroup.total_members} • Duration: {chitGroup.duration_months} Months</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 bg-slate-100 p-2 rounded-full">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex border-b border-slate-200 bg-slate-50 shrink-0 px-5">
                    <button onClick={() => setActiveTab('members')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'members' ? 'border-primary-600 text-primary-700' : 'border-transparent text-slate-600 hover:text-slate-900'}`}>
                        <Users size={16} /> Members ({details.members.length})
                    </button>
                    <button onClick={() => setActiveTab('payments')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'payments' ? 'border-primary-600 text-primary-700' : 'border-transparent text-slate-600 hover:text-slate-900'}`}>
                        <CreditCard size={16} /> Collect Payment
                    </button>
                    <button onClick={() => setActiveTab('payouts')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'payouts' ? 'border-primary-600 text-primary-700' : 'border-transparent text-slate-600 hover:text-slate-900'}`}>
                        <Gift size={16} /> Process Payout
                    </button>
                    <button onClick={() => setActiveTab('schedule')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'schedule' ? 'border-primary-600 text-primary-700' : 'border-transparent text-slate-600 hover:text-slate-900'}`}>
                        <FileText size={16} /> Installment Schedule
                    </button>
                </div>

                <div className="p-5 overflow-y-auto flex-1 bg-slate-50/30">
                    {/* MEMBERS TAB */}
                    {activeTab === 'members' && (
                        <div className="space-y-6">
                            {details.members.length < chitGroup.total_members && (
                                <form onSubmit={handleAddMember} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end">
                                    <div className="flex-1 min-w-[200px]">
                                        <label className="block text-xs font-medium text-slate-700 mb-1">Select Customer</label>
                                        <select required value={memberForm.customer_id} onChange={(e) => setMemberForm({ ...memberForm, customer_id: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                                            <option value="">-- Choose Customer --</option>
                                            {customers.map(c => <option key={c._id} value={c._id}>{c.name} ({c.customer_code})</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700 mb-1">Ticket / Member #</label>
                                        <input required type="number" value={memberForm.member_number} onChange={(e) => setMemberForm({ ...memberForm, member_number: e.target.value })} className="w-32 px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="e.g. 1" />
                                    </div>
                                    <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 flex items-center gap-2">
                                        <UserPlus size={16} /> Add Member
                                    </button>
                                </form>
                            )}

                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                                            <th className="p-3">Ticket #</th>
                                            <th className="p-3">Customer Name</th>
                                            <th className="p-3">Code</th>
                                            <th className="p-3 text-center">Payout Rcvd?</th>
                                            <th className="p-3 text-center">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {details.members.map(m => (
                                            <tr key={m._id} className="hover:bg-slate-50">
                                                <td className="p-3 text-sm font-bold text-slate-700">#{m.member_number}</td>
                                                <td className="p-3 text-sm font-medium text-slate-900">{m.customer_id?.name || 'Unknown'}</td>
                                                <td className="p-3 text-sm text-slate-500">{m.customer_id?.customer_code}</td>
                                                <td className="p-3 text-center">
                                                    {m.payout_received ?
                                                        <span className="inline-flex py-1 px-2 rounded-full bg-green-100 text-green-700 text-xs font-bold">Yes (M{m.payout_month})</span> :
                                                        <span className="inline-flex py-1 px-2 rounded-full bg-slate-100 text-slate-500 text-xs">No</span>
                                                    }
                                                </td>
                                                <td className="p-3 text-center">
                                                    <span className={`inline-flex px-2 py-1 rounded text-xs font-medium capitalize ${m.status === 'active' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>{m.status}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* PAYMENTS TAB */}
                    {activeTab === 'payments' && (
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="w-full md:w-1/3">
                                <form onSubmit={handlePayment} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-4">
                                    <h3 className="font-bold text-slate-800">Log New Payment</h3>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700 mb-1">Select Member</label>
                                        <select required value={paymentForm.customer_id} onChange={(e) => setPaymentForm({ ...paymentForm, customer_id: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                                            <option value="">-- Choose Member --</option>
                                            {details.members.map(m => <option key={m._id} value={m.customer_id?._id}>{m.customer_id?.name} (#{m.member_number})</option>)}
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700 mb-1">Installment Month</label>
                                            <select required value={paymentForm.installment_number} onChange={(e) => {
                                                const month = e.target.value;
                                                const scheduledAmount = chitGroup.installments?.find(i => Number(i.month) === Number(month))?.amount || '';
                                                setPaymentForm({ ...paymentForm, installment_number: month, amount: scheduledAmount });
                                            }} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                                                <option value="">-- Month --</option>
                                                {Array.from({ length: chitGroup.duration_months }, (_, i) => i + 1).map(m => (
                                                    <option key={m} value={m}>Month {m}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700 mb-1">Amount (₹)</label>
                                            <input required type="number" readOnly={true} value={paymentForm.amount} className="w-full px-3 py-2 border border-slate-200 bg-slate-50 text-slate-500 rounded-lg text-sm cursor-not-allowed" placeholder="Auto-filled" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700 mb-1">Payment Method</label>
                                        <select required value={paymentForm.payment_method} onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                                            <option value="cash">Cash</option>
                                            <option value="upi">UPI</option>
                                            <option value="bank_transfer">Bank Transfer</option>
                                        </select>
                                    </div>
                                    <button type="submit" className="w-full py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition-colors">
                                        Save Payment
                                    </button>
                                </form>
                            </div>
                            <div className="w-full md:w-2/3 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="p-4 border-b border-slate-100 bg-slate-50">
                                    <h3 className="font-bold text-slate-800 text-sm">Recent Ledger Entries</h3>
                                </div>
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                                            <th className="p-3">Receipt</th>
                                            <th className="p-3">Member</th>
                                            <th className="p-3 text-center">Month</th>
                                            <th className="p-3 text-right">Amount</th>
                                            <th className="p-3">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {details.payments.length === 0 ? (
                                            <tr><td colSpan="5" className="p-4 text-center text-sm text-slate-500">No payments recorded yet.</td></tr>
                                        ) : details.payments.map(p => (
                                            <tr key={p._id} className="hover:bg-slate-50">
                                                <td className="p-3 text-xs text-slate-400 font-mono">{p.receipt_number}</td>
                                                <td className="p-3 text-sm font-medium text-slate-800">{p.customer_id?.name || 'Unknown'}</td>
                                                <td className="p-3 text-center text-sm font-bold text-indigo-600">M{p.installment_number}</td>
                                                <td className="p-3 text-right text-sm font-bold text-green-600">₹{p.amount?.toLocaleString()}</td>
                                                <td className="p-3 text-xs text-slate-500">{new Date(p.payment_date).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* PAYOUTS TAB */}
                    {activeTab === 'payouts' && (
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="w-full md:w-1/3">
                                <form onSubmit={handlePayout} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-4">
                                    <h3 className="font-bold text-slate-800">Process Monthly Payout</h3>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700 mb-1">Select Awarding Member</label>
                                        <select required value={payoutForm.customer_id} onChange={(e) => setPayoutForm({ ...payoutForm, customer_id: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                                            <option value="">-- Choose Member --</option>
                                            {details.members.filter(m => !m.payout_received).map(m => (
                                                <option key={m._id} value={m.customer_id?._id}>{m.customer_id?.name} (#{m.member_number})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700 mb-1">Target Month</label>
                                            <select required value={payoutForm.payout_month} onChange={(e) => setPayoutForm({ ...payoutForm, payout_month: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                                                <option value="">-- Month --</option>
                                                {Array.from({ length: chitGroup.duration_months }, (_, i) => i + 1)
                                                    .filter(m => !details.payouts.some(p => Number(p.payout_month) === Number(m)))
                                                    .map(m => (
                                                        <option key={m} value={m}>Month {m}</option>
                                                    ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700 mb-1">Payout Amount</label>
                                            <input required type="number" readOnly value={payoutForm.payout_amount} className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-sm text-slate-500 cursor-not-allowed" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700 mb-1">Notes</label>
                                        <input type="text" value={payoutForm.notes} onChange={(e) => setPayoutForm({ ...payoutForm, notes: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="Optional notes" />
                                    </div>
                                    <button type="submit" className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors">
                                        Issue Payout
                                    </button>
                                </form>
                            </div>
                            <div className="w-full md:w-2/3 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="p-4 border-b border-slate-100 bg-slate-50">
                                    <h3 className="font-bold text-slate-800 text-sm">Payout History</h3>
                                </div>
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                                            <th className="p-3 text-center">Month</th>
                                            <th className="p-3">Awarded To</th>
                                            <th className="p-3 text-right">Amount</th>
                                            <th className="p-3">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {details.payouts.length === 0 ? (
                                            <tr><td colSpan="4" className="p-4 text-center text-sm text-slate-500">No payouts processed yet.</td></tr>
                                        ) : details.payouts.sort((a, b) => a.payout_month - b.payout_month).map(p => (
                                            <tr key={p._id} className="hover:bg-slate-50">
                                                <td className="p-3 text-center text-sm font-bold text-indigo-600">Month {p.payout_month}</td>
                                                <td className="p-3 text-sm font-bold text-slate-800">{p.customer_id?.name || 'Unknown'}</td>
                                                <td className="p-3 text-right text-sm font-bold text-amber-600">₹{p.payout_amount?.toLocaleString()}</td>
                                                <td className="p-3 text-xs text-slate-500">{new Date(p.payout_date).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* SCHEDULE TAB */}
                    {activeTab === 'schedule' && (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden max-w-2xl mx-auto">
                            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                                <h3 className="font-bold text-slate-800 text-sm">Fixed Installment Schedule</h3>
                                <span className="text-xs font-bold text-primary-600 bg-primary-100 px-2 py-1 rounded-full">Target: ₹{chitGroup.chit_value?.toLocaleString()}</span>
                            </div>
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                                        <th className="p-3 pl-6">Month</th>
                                        <th className="p-3 text-right pr-6">Required Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {chitGroup.installments?.map(i => (
                                        <tr key={i.month} className="hover:bg-slate-50">
                                            <td className="p-3 pl-6 text-sm font-bold text-slate-700">Month {i.month}</td>
                                            <td className="p-3 pr-6 text-right text-sm font-medium text-slate-900">₹{i.amount?.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChitLedgerModal;
