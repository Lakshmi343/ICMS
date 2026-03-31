import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    User,
    Home,
    BookOpen,
    Award,
    CreditCard,
    Briefcase,
    MessageSquare,
    LogOut,
    Menu,
    X,
    Bell,
    Settings,
    ChevronRight,
    ChevronLeft,
    Calendar,
    FileText,
    Users,
    Target,
    AlertCircle,
    Clock,
    Megaphone
} from 'lucide-react';


const StudentLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const navigation = [
        {
            id: 'overview',
            label: 'Dashboard Overview',
            icon: Home,
            path: '/student/dashboard'
        },
        {
            id: 'announcements',
            label: 'Announcements',
            icon: Megaphone,
            path: '/student/announcements'
        },
        {
            id: 'attendance',
            label: 'Attendance Details',
            icon: Users,
            path: '/student/attendance'
        },
        {
            id: 'marks',
            label: 'Internal Marks',
            icon: Target,
            path: '/student/internal-marks'
        },
        {
            id: 'semester',
            label: 'Semester Registration',
            icon: BookOpen,
            path: '/student/semester-registration'
        },
        {
            id: 'academic',
            label: 'Academic Records',
            icon: BookOpen,
            path: '/student/academic-records'
        },
        {
            id: 'performance',
            label: 'Performance Tracking',
            icon: Award,
            path: '/student/performance-tracking'
        },
        {
            id: 'fees',
            label: 'Fee Management',
            icon: CreditCard,
            path: '/student/fee-management'
        },
        {
            id: 'exams',
            label: 'Examinations',
            icon: Calendar,
            path: '/student/exams'
        },
        {
            id: 'hostel',
            label: 'Hostel Management',
            icon: Home,
            path: '/student/hostel-management'
        },
        {
            id: 'placement',
            label: 'Placement Services',
            icon: Briefcase,
            path: '/student/placement-services'
        },
        {
            id: 'leave',
            label: 'Leave & Communication',
            icon: MessageSquare,
            path: '/student/leave-communication'
        },
        {
            id: 'notes',
            label: 'Study Notes',
            icon: BookOpen,
            path: '/student/study-notes'
        },
        {
            id: 'assignments',
            label: 'Assignments',
            icon: FileText,
            path: '/student/assignments'
        },
        {
            id: 'hod-tasks',
            label: 'Official Tasks',
            icon: Clock,
            path: '/student/tasks'
        },
        {
            id: 'profile',
            label: 'My Profile',
            icon: User,
            path: '/student/profile'
        }
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar */}
            <aside
                className={`bg-white shadow-xl fixed inset-y-0 left-0 z-50 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-72' : 'w-20'
                    }`}
            >
                <div className="flex flex-col h-full">
                    {/* Logo / Header */}
                    <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100">
                        {isSidebarOpen ? (
                            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                ICMS Student
                            </h1>
                        ) : (
                            <span className="text-xl font-bold text-blue-600 mx-auto">IS</span>
                        )}
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
                        >
                            {isSidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
                        </button>
                    </div>

                    {/* User Profile Summary */}
                    <div className={`p-4 border-b border-gray-100 ${!isSidebarOpen && 'flex justify-center'}`}>
                        <div className={`flex items-center gap-3 ${!isSidebarOpen && 'flex-col'}`}>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-blue-600 shadow-sm">
                                <User size={20} />
                            </div>
                            {isSidebarOpen && (
                                <div className="overflow-hidden">
                                    <p className="font-semibold text-gray-800 truncate">{user?.name || 'Student'}</p>
                                    <p className="text-xs text-gray-500 truncate">{user?.email || 'student@icms.edu'}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Navigation Links */}
                    <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                        {navigation.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => navigate(item.path)}
                                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative
                    ${isActive
                                            ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                                            : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                                        } ${!isSidebarOpen && 'justify-center'}`}
                                >
                                    <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                                    {isSidebarOpen && (
                                        <span className="font-medium text-sm">{item.label}</span>
                                    )}
                                    {/* Tooltip for collapsed state */}
                                    {!isSidebarOpen && (
                                        <div className="absolute left-14 bg-gray-900 text-white px-3 py-1.5 rounded-md text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                                            {item.label}
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    {/* Bottom Actions */}
                    <div className="p-4 border-t border-gray-100 space-y-2">
                        <button
                            onClick={handleLogout}
                            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 text-red-600 hover:bg-red-50 group
                ${!isSidebarOpen && 'justify-center'}`}
                        >
                            <LogOut size={20} />
                            {isSidebarOpen && <span className="font-medium text-sm">Logout</span>}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div
                className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out ${isSidebarOpen ? 'ml-72' : 'ml-20'
                    }`}
            >
                {/* Top Header */}
                <header className="h-16 bg-white shadow-sm border-b border-gray-100 px-8 flex items-center justify-between sticky top-0 z-40">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">
                            {navigation.find(n => n.path === location.pathname)?.label || 'Dashboard'}
                        </h2>
                        <p className="text-sm text-gray-500 hidden sm:block">
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2 text-gray-500 hover:text-blue-600 bg-gray-50 hover:bg-blue-50 rounded-full transition-colors relative">
                            <Bell size={20} />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                        </button>
                        <button className="p-2 text-gray-500 hover:text-blue-600 bg-gray-50 hover:bg-blue-50 rounded-full transition-colors">
                            <Settings size={20} />
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="p-8 flex-1 overflow-x-hidden">
                    {(user?.feeStatus === 'overdue' || user?.servicesRestricted) && [
                        '/student/study-notes',
                        '/student/assignments',
                        '/student/academic-records',
                        '/student/performance-tracking',
                        '/student/exams',
                        '/student/placement-services',
                        '/student/internal-marks'
                    ].some(p => location.pathname.startsWith(p)) ? (
                        <div className="bg-red-50 text-red-700 p-8 rounded-xl border border-red-200 text-center shadow-sm max-w-2xl mx-auto mt-10">
                            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
                            <h2 className="text-2xl font-bold mb-3">Payment Delayed</h2>
                            <p className="mb-6 text-red-600">You will not be able to access features like downloading notes or assignments until the payment is completed.</p>
                            <button onClick={() => navigate('/student/fee-management')} className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 font-medium transition-colors shadow-sm">
                                Pay Fees Now
                            </button>
                        </div>
                    ) : (
                        <Outlet />
                    )}
                </main>
            </div>
        </div>
    );
};

export default StudentLayout;
