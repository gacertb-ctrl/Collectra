import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
    LayoutDashboard, Users, CreditCard, Wallet,
    MapPin, UserCheck, FileText, Receipt, Settings,
    LogOut
} from 'lucide-react';
import { logout } from '../store/authSlice';

const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Customers', icon: Users, path: '/customers' },
    { name: 'Chit Groups', icon: Wallet, path: '/chits' },
    { name: 'Loans', icon: CreditCard, path: '/loans' },
    { name: 'Collections', icon: MapPin, path: '/collections' },
    { name: 'Agents', icon: UserCheck, path: '/agents' },
    { name: 'Reports', icon: FileText, path: '/reports' },
    { name: 'Expenses', icon: Receipt, path: '/expenses' },
    { name: 'Settings', icon: Settings, path: '/settings' },
];

const Sidebar = ({ mobileOpen, setMobileOpen }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const user = useSelector((state) => state.auth.user);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    const navClass = ({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
            ? 'bg-primary-50 text-primary-600 font-medium'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
        }`;

    // Filter menu for agents
    const filteredMenuItems = user?.role === 'agent'
        ? menuItems.filter(item => ['Dashboard', 'Customers', 'Collections'].includes(item.name))
        : menuItems;

    return (
        <>
            {/* Mobile backdrop */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black/50 lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex flex-col h-full">

                    {/* Logo Area */}
                    <div className="flex items-center justify-center h-16 border-b border-slate-200">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary-600 text-white font-bold text-xl">
                                C
                            </div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-indigo-600">
                                Collectra
                            </span>
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                        {filteredMenuItems.map((item) => (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                className={navClass}
                                onClick={() => setMobileOpen(false)}
                            >
                                <item.icon size={20} />
                                <span>{item.name}</span>
                            </NavLink>
                        ))}
                    </div>

                    {/* User & Logout */}
                    <div className="p-4 border-t border-slate-200">
                        <div className="mb-4 flex items-center gap-3 px-2">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                                {user?.name?.charAt(0) || 'U'}
                            </div>
                            <div className="flex flex-col overflow-hidden">
                                <span className="text-sm font-medium text-slate-900 truncate">{user?.name}</span>
                                <span className="text-xs text-slate-500 capitalize">{user?.role}</span>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                        >
                            <LogOut size={18} />
                            <span>Sign out</span>
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
