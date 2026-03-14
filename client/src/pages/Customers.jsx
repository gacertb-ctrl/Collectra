import React, { useState, useEffect } from 'react';
import { Search, Plus, MoreVertical, Edit, Trash2, X } from 'lucide-react';
import { getCustomers, createCustomer, deleteCustomer } from '../services/api';

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newCustomer, setNewCustomer] = useState({ name: '', customer_code: '', phone: '', address: '' });
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredCustomers = customers.filter(customer =>
        (customer.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (customer.customer_code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (customer.phone || '').includes(searchTerm)
    );

    useEffect(() => {
        const loadCustomers = async () => {
            try {
                const response = await getCustomers();
                setCustomers(response.data);
            } catch (err) {
                console.error("Failed to load customers", err);
            } finally {
                setLoading(false);
            }
        };
        loadCustomers();
    }, []);

    const handleCreateCustomer = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await createCustomer(newCustomer);
            setCustomers([...customers, response.data]);
            setIsAddModalOpen(false);
            setNewCustomer({ name: '', customer_code: '', phone: '', address: '' });
        } catch (error) {
            console.error("Failed to create customer", error);
            alert(error.response?.data?.message || "Error creating customer");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteCustomer = async (id) => {
        if (!window.confirm("Are you sure you want to delete this customer?")) return;
        try {
            await deleteCustomer(id);
            setCustomers(customers.filter(c => c._id !== id && c.id !== id));
        } catch (error) {
            console.error("Failed to delete customer", error);
            alert("Error deleting customer");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Customers</h1>
                    <p className="text-slate-500 mt-1">Manage your customer database and profiles.</p>
                </div>
                <button
                    onClick={() => {
                        setNewCustomer({ ...newCustomer, customer_code: `CUS-${Math.floor(1000 + Math.random() * 9000)}` });
                        setIsAddModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg shadow-sm hover:bg-primary-700 transition-colors font-medium">
                    <Plus size={18} />
                    <span>Add Customer</span>
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between gap-4">
                    <div className="relative w-full sm:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search customers by name, phone or code..."
                            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                        />
                    </div>
                    <div className="flex gap-2 text-sm">
                        <select className="border border-slate-200 rounded-lg px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer">
                            <option>All Status</option>
                            <option>Active</option>
                            <option>Defaulter</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                <th className="p-4 font-medium">Customer Code</th>
                                <th className="p-4 font-medium">Name</th>
                                <th className="p-4 font-medium">Contact</th>
                                <th className="p-4 font-medium">Branch</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-slate-500">Loading customers...</td>
                                </tr>
                            ) : filteredCustomers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-slate-500">No customers found.</td>
                                </tr>
                            ) : filteredCustomers.map((customer) => (
                                <tr key={customer._id || customer.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4 text-sm font-medium text-slate-900">{customer.customer_code || customer.code}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">
                                                {customer.name?.charAt(0) || 'U'}
                                            </div>
                                            <span className="text-sm font-medium text-slate-900">{customer.name}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-slate-600">{customer.phone}</td>
                                    <td className="p-4 text-sm text-slate-600">Branch</td>
                                    <td className="p-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${customer.status === 'active' ? 'bg-green-100 text-green-800' :
                                            customer.status === 'defaulter' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-800'
                                            }`}>
                                            {customer.status?.charAt(0).toUpperCase() + customer.status?.slice(1)}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right flex justify-end gap-2">
                                        <button onClick={() => handleDeleteCustomer(customer._id || customer.id)} className="p-1.5 text-slate-400 hover:text-red-600 rounded bg-slate-50 hover:bg-red-50 transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500">
                    <span>Showing 1 to {customers.length} of {customers.length} results</span>
                    <div className="flex gap-1">
                        <button className="px-3 py-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-50">Prev</button>
                        <button className="px-3 py-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-50">Next</button>
                    </div>
                </div>
            </div>

            {/* Add Customer Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-slate-900">Add New Customer</h2>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateCustomer} className="p-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                <input required type="text" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. Ramesh Kumar" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Customer Code</label>
                                <input required type="text" value={newCustomer.customer_code} onChange={(e) => setNewCustomer({ ...newCustomer, customer_code: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. CUS-1005" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                                <input required type="text" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" placeholder="e.g. 9876543210" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                                <textarea required value={newCustomer.address} onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-primary-500 focus:border-primary-500" rows="3" placeholder="Full address..."></textarea>
                            </div>
                            <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors font-medium">Cancel</button>
                                <button type="submit" disabled={saving} className="px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors font-medium disabled:opacity-50">
                                    {saving ? 'Saving...' : 'Create Customer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Customers;
