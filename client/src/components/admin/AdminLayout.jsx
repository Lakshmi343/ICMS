import React, { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { BarChart3, Users, BookOpen, GraduationCap, Settings, LogOut, LayoutDashboard, ChevronRight, UserCheck, ClipboardList, CreditCard, PieChart, Menu, X, Bell, Home, Briefcase, Megaphone, Book } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const SidebarItem = ({ to, icon: Icon, label, collapsed }) => (
    <NavLink
        to={to}
        className={({ isActive }) =>
            `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                ? 'bg-primary-700 text-white shadow-lg shadow-primary-700/30'
                : 'text-slate-500 hover:bg-primary-50 hover:text-primary-700'
            }`
        }
    >
        <Icon size={20} className="shrink-0" />
        {!collapsed && <span className="font-semibold text-sm">{label}</span>}
        {!collapsed && (
            <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        )}
    </NavLink>
);

const AdminLayout = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();

    const allMenuItems = [
        { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Overview' },
        { to: '/admin/users', icon: UserCheck, label: 'User Management' },
        { to: '/admin/departments', icon: BookOpen, label: 'Departments' },
        { to: '/admin/fees', icon: CreditCard, label: 'Fee Management' },
        { to: '/admin/hostel', icon: Home, label: 'Hostel Management' },
        { to: '/admin/exams', icon: ClipboardList, label: 'Examinations' },
        { to: '/admin/placement', icon: Briefcase, label: 'Placement Cell' },
        { to: '/admin/announcements', icon: Megaphone, label: 'Announcements' },
        { to: '/admin/subjects', icon: Book, label: 'Subjects' },
        { to: '/admin/reports', icon: BarChart3, label: 'Reports & Analytics' },
        { to: '/admin/fee-reports', icon: ClipboardList, label: 'Fee Reports' },
        { to: '/admin/settings', icon: Settings, label: 'Settings' },
    ];

    const menuItems = allMenuItems.filter(item => {
        if (user.role === 'Accounts') {
            return ['Overview', 'Fee Management', 'Fee Reports', 'Settings'].includes(item.label);
        }
        return true;
    });

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">

            <aside
                className={`hidden md:flex flex-col bg-white border-r border-slate-100 transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'
                    }`}
            >
                <div className="p-6 flex items-center space-x-3 mb-4">
                    <div className="bg-primary-700 p-2 rounded-lg shrink-0">
                        <GraduationCap className="text-white" size={24} />
                    </div>
                    {!collapsed && <span className="text-xl font-bold text-slate-800 tracking-tight">ICMS</span>}
                </div>

                <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
                    {menuItems.map((item) => (
                        <SidebarItem key={item.to} {...item} collapsed={collapsed} />
                    ))}
                </nav>

                <div className="p-4 border-t border-slate-100">
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center space-x-3 px-4 py-3 w-full rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200"
                    >
                        <LogOut size={20} className="shrink-0" />
                        {!collapsed && <span className="font-semibold text-sm">Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top Navbar */}
                <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-6 sticky top-0 z-40">
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className="hidden md:flex p-2 text-slate-500 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                        <Menu size={20} />
                    </button>

                    <button
                        onClick={() => setMobileMenuOpen(true)}
                        className="md:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                        <Menu size={20} />
                    </button>

                    <div className="flex items-center space-x-4">
                        <button className="p-2 text-slate-400 hover:text-primary-700 relative">
                            <Bell size={20} />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                        <div className="h-8 w-px bg-slate-100 mx-2"></div>
                        <div
                            onClick={() => navigate('/admin/settings')}
                            className="flex items-center space-x-3 cursor-pointer group"
                        >
                            <div className="text-right hidden sm:block">
                                <div className="text-sm font-bold text-slate-800">{user?.name || "System Admin"}</div>
                                <div className="text-[10px] font-bold text-primary-600 uppercase">{user?.role === 'SuperAdmin' ? 'Super User' : (user?.role || 'Staff')}</div>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-primary-100 border border-primary-200 flex items-center justify-center text-primary-700 font-bold overflow-hidden group-hover:shadow-md transition-shadow">
                                <Users size={20} />
                            </div>
                        </div>
                    </div>
                </header>


                <main className="flex-1 overflow-y-auto p-6 lg:p-10">
                    <Outlet />
                </main>
            </div>


            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
                    <div className="absolute top-0 bottom-0 left-0 w-64 bg-white shadow-2xl flex flex-col animate-slide-in-left">
                        <div className="p-6 flex items-center justify-between border-b border-slate-50">
                            <div className="flex items-center space-x-3">
                                <div className="bg-primary-700 p-2 rounded-lg">
                                    <GraduationCap className="text-white" size={20} />
                                </div>
                                <span className="text-xl font-bold text-slate-800 tracking-tight">ICMS</span>
                            </div>
                            <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </div>
                        <nav className="flex-1 p-4 space-y-2 mt-4">
                            {menuItems.map((item) => (
                                <SidebarItem key={item.to} {...item} collapsed={false} />
                            ))}
                        </nav>
                        <div className="p-6 border-t border-slate-50">
                            <button onClick={() => navigate('/')} className="flex items-center space-x-3 text-red-500 font-bold">
                                <LogOut size={20} />
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminLayout;
