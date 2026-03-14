import React from 'react';
import { Menu, Bell } from 'lucide-react';

const Navbar = ({ setMobileOpen }) => {
    return (
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 lg:px-8 z-10 sticky top-0">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => setMobileOpen(true)}
                    className="p-2 -ml-2 text-slate-600 rounded-lg hover:bg-slate-100 lg:hidden focus:outline-none"
                >
                    <Menu size={24} />
                </button>
                <h2 className="text-xl font-semibold text-slate-800 hidden sm:block">
                    Dashboard
                </h2>
            </div>

            <div className="flex items-center gap-4">
                <button className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                    <Bell size={20} />
                    <span className="absolute top-1 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                </button>
            </div>
        </header>
    );
};

export default Navbar;
