import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = () => {
    const { isAuthenticated } = useSelector((state) => state.auth);
    const [mobileOpen, setMobileOpen] = useState(false);

    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50">
            <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

            <div className="flex flex-col flex-1 lg:pl-64 w-full">
                <Navbar setMobileOpen={setMobileOpen} />

                <main className="flex-1 overflow-y-auto p-4 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
