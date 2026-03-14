import React, { useState, useEffect } from 'react';
import { Download, TrendingUp, Users, Wallet } from 'lucide-react';
import { getDailyCollectionReport } from '../services/api';

const Reports = () => {
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const response = await getDailyCollectionReport();
                setReportData(response.data);
            } catch (err) {
                console.error("Failed to load daily report", err);
            } finally {
                setLoading(false);
            }
        };
        fetchReport();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
                    <p className="text-slate-500 mt-1">View summarized financial data and agent performance.</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg shadow-sm hover:bg-slate-50 transition-colors font-medium">
                    <Download size={18} />
                    <span>Export Summary</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between h-40">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-slate-500 font-medium text-sm">Today's Collections</p>
                            <h3 className="text-3xl font-bold text-slate-900 mt-2">
                                ₹{loading ? "..." : (reportData?.totalCollections || 0).toLocaleString()}
                            </h3>
                        </div>
                        <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                            <Wallet size={24} />
                        </div>
                    </div>
                    <p className="text-sm font-medium text-green-600 flex items-center gap-1">
                        <TrendingUp size={16} /> Data from active receipts
                    </p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between h-40">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-slate-500 font-medium text-sm">Active Agents</p>
                            <h3 className="text-3xl font-bold text-slate-900 mt-2">
                                {loading ? "..." : (reportData?.agentPerformance?.length || 0)}
                            </h3>
                        </div>
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                            <Users size={24} />
                        </div>
                    </div>
                    <p className="text-sm border-t border-slate-50 pt-3 text-slate-500">Currently logging collections today</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-4 border-b border-slate-100">
                    <h3 className="font-bold text-slate-800">Agent Performance Breakdown</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                <th className="p-4 font-medium">Agent ID</th>
                                <th className="p-4 font-medium">Total Collected</th>
                                <th className="p-4 font-medium">Collections Count</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="3" className="p-8 text-center text-slate-500">Loading performance data...</td></tr>
                            ) : !reportData || !reportData.agentPerformance || reportData.agentPerformance.length === 0 ? (
                                <tr><td colSpan="3" className="p-8 text-center text-slate-500">No agent performance data for today.</td></tr>
                            ) : reportData.agentPerformance.map((perf, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4 text-sm font-medium text-slate-900 border-none">{perf._id || 'Unknown'}</td>
                                    <td className="p-4 text-sm font-bold text-green-600 border-none">₹{perf.totalCollected?.toLocaleString() || 0}</td>
                                    <td className="p-4 text-sm text-slate-600 border-none">{perf.count} Receipts</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;
