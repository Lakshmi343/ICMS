import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    BookOpen,
    Users,
    ClipboardCheck,
    Bell,
    LogOut,
    Menu,
    X,
    GraduationCap,
    Calendar,
    FileText,
    ClipboardList,
    BarChart2,
    PenLine,
    Target,
    Clock,
    CreditCard,
    Megaphone
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const TeacherLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/teacher/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/teacher/announcements', icon: Megaphone, label: 'Announcements' },
        { path: '/teacher/study-notes', icon: BookOpen, label: 'Study Notes' },
        { path: '/teacher/assignments', icon: FileText, label: 'Assignments' },
        { path: '/teacher/attendance', icon: ClipboardList, label: 'Attendance' },
        { path: '/teacher/internal-marks', icon: Target, label: 'Internal Marks' },
        { path: '/teacher/semester-registrations', icon: Users, label: 'Semester Registration' },
        { path: '/teacher/evaluation', icon: PenLine, label: 'Evaluation' },
        { path: '/teacher/students', icon: Users, label: 'Students' },
        { path: '/teacher/analytics', icon: BarChart2, label: 'Analytics' },
        { path: '/teacher/leave-requests', icon: Calendar, label: 'Leave Requests' },
        { path: '/teacher/tasks', icon: Clock, label: 'HOD Tasks' },
        { path: '/teacher/fee-reports', icon: CreditCard, label: 'Fee Reports' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside
                className={`bg-white shadow-xl fixed inset-y-0 left-0 z-50 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-72' : 'w-20'
                    }`}
            >
                <div className="h-full flex flex-col">
                    {/* Logo */}
                    <div className="h-20 flex items-center justify-center border-b border-gray-100">
                        <div className={`flex items-center space-x-3 ${!isSidebarOpen && 'justify-center'}`}>
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                                <GraduationCap className="w-6 h-6" />
                            </div>
                            {isSidebarOpen && (
                                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                                    ICMS Faculty
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto custom-scrollbar">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname.startsWith(item.path);

                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 group ${isActive
                                        ? 'bg-indigo-50 text-indigo-600 shadow-sm'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 mx-1'
                                        } ${!isSidebarOpen && 'justify-center px-2'}`}
                                >
                                    <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'
                                        }`} />
                                    {isSidebarOpen && (
                                        <span className="font-medium truncate">{item.label}</span>
                                    )}

                                    {!isSidebarOpen && (
                                        <div className="absolute left-full ml-4 px-3 py-1.5 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                                            {item.label}
                                        </div>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* User Profile Summary */}
                    <div className="p-4 border-t border-gray-100">
                        <div className={`flex items-center ${isSidebarOpen ? 'space-x-3' : 'justify-center'}`}>
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                                {user?.name?.charAt(0) || 'T'}
                            </div>
                            {isSidebarOpen && (
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || 'Faculty Member'}</p>
                                    <p className="text-xs text-indigo-600 truncate">{user?.role || 'Teacher'}</p>
                                </div>
                            )}
                            {isSidebarOpen && (
                                <button
                                    onClick={handleLogout}
                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Logout"
                                >
                                    <LogOut className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </aside>


            <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out ${isSidebarOpen ? 'ml-72' : 'ml-20'
                }`}>

                <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-gray-200/80 px-8 py-4">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2 -ml-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                            {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>

                        <div className="flex items-center space-x-6">
                            <button className="relative p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                            </button>

                            <div className="h-6 w-px bg-gray-200"></div>

                            <div className="flex items-center space-x-3">
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-medium text-gray-900">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>


                <main className="p-8 flex-1 overflow-x-hidden">
                    <div className="max-w-7xl mx-auto animate-fade-in">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default TeacherLayout;
