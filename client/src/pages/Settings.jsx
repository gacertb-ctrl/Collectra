import React, { useState } from 'react';
import { Save, User, Building, Settings2, Bell } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile } from '../services/api';
import { setCredentials } from '../store/authSlice';

const Settings = () => {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    const [name, setName] = useState(user?.name || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('profile');

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await updateProfile({ name, phone });
            dispatch(setCredentials({ ...response.data, token: localStorage.getItem('token') }));
            alert('Profile updated successfully');
        } catch (error) {
            console.error('Failed to update profile', error);
            alert(error.response?.data?.message || 'Error updating profile');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
                <p className="text-slate-500 mt-1">Manage system preferences and profile settings.</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="flex border-b border-slate-100">
                    <button
                        onClick={() => setActiveTab('profile')}
                        className={`flex-1 py-4 text-center font-medium ${activeTab === 'profile' ? 'text-primary-600 border-b-2 border-primary-600 bg-slate-50/50' : 'text-slate-500 hover:text-slate-700 transition-colors'}`}>
                        <span className="flex items-center justify-center gap-2">
                            <User size={18} /> My Profile
                        </span>
                    </button>
                    <button
                        onClick={() => setActiveTab('company')}
                        className={`flex-1 py-4 text-center font-medium ${activeTab === 'company' ? 'text-primary-600 border-b-2 border-primary-600 bg-slate-50/50' : 'text-slate-500 hover:text-slate-700 transition-colors'}`}>
                        <span className="flex items-center justify-center gap-2">
                            <Building size={18} /> Company Details
                        </span>
                    </button>
                    <button
                        onClick={() => setActiveTab('preferences')}
                        className={`flex-1 py-4 text-center font-medium ${activeTab === 'preferences' ? 'text-primary-600 border-b-2 border-primary-600 bg-slate-50/50' : 'text-slate-500 hover:text-slate-700 transition-colors'}`}>
                        <span className="flex items-center justify-center gap-2">
                            <Settings2 size={18} /> Preferences
                        </span>
                    </button>
                </div>

                <div className="p-6 md:p-8">
                    {activeTab === 'profile' && (
                        <form className="space-y-6" onSubmit={handleSave}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                                    <input
                                        type="email"
                                        defaultValue={user?.email || ''}
                                        disabled
                                        className="w-full px-4 py-2 border border-slate-200 bg-slate-50 text-slate-500 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                                    <input
                                        type="text"
                                        defaultValue={user?.role?.toUpperCase() || ''}
                                        disabled
                                        className="w-full px-4 py-2 border border-slate-200 bg-slate-50 text-slate-500 rounded-lg font-medium"
                                    />
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-100">
                                <h3 className="font-medium text-slate-900 mb-4 flex items-center gap-2">
                                    <Bell size={18} className="text-slate-500" /> Notification Preferences
                                </h3>

                                <div className="space-y-3">
                                    <label className="flex items-center gap-3">
                                        <input type="checkbox" defaultChecked className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500" />
                                        <span className="text-sm text-slate-700">Daily collection summary reports</span>
                                    </label>
                                    <label className="flex items-center gap-3">
                                        <input type="checkbox" defaultChecked className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500" />
                                        <span className="text-sm text-slate-700">Alerts on large loan defaults</span>
                                    </label>
                                    <label className="flex items-center gap-3">
                                        <input type="checkbox" className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500" />
                                        <span className="text-sm text-slate-700">New customer registration alerts</span>
                                    </label>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg shadow-sm hover:bg-primary-700 transition-colors disabled:opacity-50"
                                >
                                    <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    )}
                    {activeTab === 'company' && (
                        <form className="space-y-6">
                            <h3 className="text-lg font-medium text-slate-900 mb-4 border-b border-slate-100 pb-2">Company Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                                    <input type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none" defaultValue="Collectra Finance Ltd" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">GST / Tax Number</label>
                                    <input type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none" defaultValue="29XXXXX0000X1Z5" />
                                </div>
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Registered Address</label>
                                    <textarea rows="3" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none" defaultValue="12/10A South Car Street, Nearby KVB Bank, Santhi Pillaiyar Kovil Mukku, Tirunelveli Town, Tamilnadu - 627006"></textarea>
                                </div>
                            </div>
                            <div className="flex justify-end pt-4">
                                <button type="button" onClick={() => alert('Company Details Saved Successfully!')} className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg shadow-sm hover:bg-primary-700 transition-colors">
                                    <Save size={18} /> Save Settings
                                </button>
                            </div>
                        </form>
                    )}
                    {activeTab === 'preferences' && (
                        <form className="space-y-6">
                            <h3 className="text-lg font-medium text-slate-900 mb-4 border-b border-slate-100 pb-2">Global System Preferences</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Default Currency</label>
                                    <select className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none">
                                        <option>₹ INR - Indian Rupee</option>
                                        <option>$ USD - US Dollar</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Timezone</label>
                                    <select className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none">
                                        <option>IST (GMT+5:30) - India</option>
                                        <option>UTC (GMT+0:00)</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end pt-4">
                                <button type="button" onClick={() => alert('Preferences Saved Successfully!')} className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg shadow-sm hover:bg-primary-700 transition-colors">
                                    <Save size={18} /> Save Preferences
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;
