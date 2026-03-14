import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IndianRupee, Users, TrendingUp, AlertCircle } from 'lucide-react';
import DashboardCard from '../components/DashboardCards';
import { getDashboardStats } from '../services/api';

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await getDashboardStats();
                setStats(response.data);
            } catch (error) {
                console.error("Failed to load dashboard stats", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading dashboard...</div>;
    }
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
                    <p className="text-slate-500 mt-1">Welcome back, here's what's happening today.</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={() => navigate('/reports')} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg shadow-sm hover:bg-slate-50 transition-colors font-medium">
                        Generate Report
                    </button>
                    <button onClick={() => navigate('/collections')} className="px-4 py-2 bg-primary-600 text-white rounded-lg shadow-sm hover:bg-primary-700 transition-colors font-medium">
                        New Collection
                    </button>
                </div>
            </div>

            {/* Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardCard
                    title="Today's Collection"
                    value={`₹ ${stats?.todayCollection?.toLocaleString() || 0}`}
                    icon={IndianRupee}
                    colorClass="bg-green-100 text-green-600"
                    trend="up"
                    trendValue="+12%"
                />
                <DashboardCard
                    title="Active Customers"
                    value={stats?.activeCustomers || 0}
                    icon={Users}
                    colorClass="bg-blue-100 text-blue-600"
                    trend="up"
                    trendValue="+4%"
                />
                <DashboardCard
                    title="Active Chit Groups"
                    value={stats?.activeChits || 0}
                    icon={TrendingUp}
                    colorClass="bg-purple-100 text-purple-600"
                />
                <DashboardCard
                    title="Pending Dues"
                    value={`₹ ${stats?.pendingDues?.toLocaleString() || 0}`}
                    icon={AlertCircle}
                    colorClass="bg-red-100 text-red-600"
                    trend="down"
                    trendValue="-2%"
                />
            </div>

            {/* Main Charts & Tables Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
                <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Collection Trend</h3>
                    <div className="h-64 flex items-center justify-center bg-slate-50 rounded-xl border border-slate-100 text-slate-400">
                        Chart Placeholder
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-bold text-slate-800">Recent Collections</h3>
                        <button className="text-sm text-primary-600 font-medium hover:text-primary-700">View all</button>
                    </div>
                    <div className="space-y-4">
                        {stats?.recentCollections?.length === 0 ? (
                            <p className="text-sm text-slate-500 py-4 text-center">No collections yet.</p>
                        ) : stats?.recentCollections?.map((coll) => (
                            <div key={coll._id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                                        {coll.customer_id?.name ? coll.customer_id.name.substring(0, 2).toUpperCase() : '??'}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-900">{coll.customer_id?.name || 'Unknown'}</p>
                                        <p className="text-xs text-slate-500 capitalize">{coll.collection_type} • {new Date(coll.collection_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                    </div>
                                </div>
                                <div className="font-bold text-slate-700">₹{coll.amount?.toLocaleString()}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
