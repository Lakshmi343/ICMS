import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users, UserCheck, UserX, Award,
    TrendingUp, TrendingDown, BookOpen, Clock, Megaphone, Plus
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
    LineChart, Line, AreaChart, Area
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useDashboard } from '../../hooks/useDashboard';
import { useUsers } from '../../hooks/useApi';
import ApiService from '../../services/api';

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl bg-${color}-50 text-${color}-600`}>
                <Icon size={24} />
            </div>
            <div className={`flex items-center space-x-1 text-sm font-bold ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {trend === 'up' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                <span>{trendValue}%</span>
            </div>
        </div>
        <div className="text-slate-500 text-sm font-medium mb-1">{title}</div>
        <div className="text-2xl font-bold text-slate-900">{value}</div>
    </div>
);

const DashboardOverview = () => {
    const { token, user } = useAuth();
    const navigate = useNavigate();
    const { stats, loading, error } = useDashboard(token);
    const { users, pagination, loading: usersLoading, fetchUsers } = useUsers(token);

    const [announcements, setAnnouncements] = React.useState([]);

    // Fetch users when component mounts
    React.useEffect(() => {
        if (token) {
            fetchUsers();
            fetchAnnouncements();
        }
    }, [token, fetchUsers]);

    const fetchAnnouncements = async () => {
        try {
            const response = await ApiService.get('/announcements', token);
            setAnnouncements(response.data || []);
        } catch (error) {
            console.error('Failed to fetch announcements:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700">Error loading dashboard: {error}</p>
            </div>
        );
    }

    // Use real data from API or fallback to demo data
    const userStats = stats?.userStats || [];
    const statusStats = stats?.statusStats || [];
    const departmentStats = stats?.departmentStats || [];
    const recentUsers = stats?.recentUsers || users?.slice(0, 5) || [];

    // Calculate real totals: Prioritize stats from dashboard API, then pagination from users API, then user list length
    const totalUsers = stats?.totalUsers || pagination?.total || users?.length || 0;
    const activeUsers = users?.filter(u => u.status === 'Active').length || statusStats.find(s => s._id === 'Active')?.count || 0;
    const inactiveUsers = users?.filter(u => u.status === 'Inactive').length || statusStats.find(s => s._id === 'Inactive')?.count || 0;
    const totalStudents = users?.filter(u => u.role === 'Student').length || userStats.find(u => u._id === 'Student')?.count || 0;
    const totalTeachers = users?.filter(u => u.role === 'Teacher').length || userStats.find(u => u._id === 'Teacher')?.count || 0;
    const totalHODs = users?.filter(u => u.role === 'HOD').length || userStats.find(u => u._id === 'HOD')?.count || 0;
    const totalPrincipals = users?.filter(u => u.role === 'Principal').length || userStats.find(u => u._id === 'Principal')?.count || 0;
    const totalPlacementOfficers = users?.filter(u => u.role === 'PlacementOfficer').length || userStats.find(u => u._id === 'PlacementOfficer')?.count || 0;

    // Transform data for charts
    const deptData = users?.reduce((acc, user) => {
        if (user.department) {
            const deptName = (user.department && typeof user.department === 'object') ? user.department.name : (user.department || 'N/A');
            const existing = acc.find(item => item.name === deptName);
            if (existing) {
                existing.count++;
            } else {
                acc.push({ name: deptName, count: 1 });
            }
        }
        return acc;
    }, []) || [];

    const roleData = [
        { name: 'Students', count: totalStudents, color: '#3B82F6' },
        { name: 'Teachers', count: totalTeachers, color: '#10B981' },
        { name: 'HODs', count: totalHODs, color: '#8B5CF6' },
        { name: 'Principals', count: totalPrincipals, color: '#F59E0B' },
        { name: 'Placement Officers', count: totalPlacementOfficers, color: '#EF4444' }
    ].filter(item => item.count > 0);

    const statusData = [
        { name: 'Active', count: activeUsers, color: '#10B981' },
        { name: 'Inactive', count: inactiveUsers, color: '#EF4444' }
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
                <p className="text-slate-500">Welcome back! Here's what's happening at your college today.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Users"
                    value={totalUsers}
                    icon={Users}
                    trend="up"
                    trendValue="12"
                    color="blue"
                />
                <StatCard
                    title="Active Users"
                    value={activeUsers}
                    icon={UserCheck}
                    trend="up"
                    trendValue="8"
                    color="green"
                />
                <StatCard
                    title="Students"
                    value={totalStudents}
                    icon={BookOpen}
                    trend="up"
                    trendValue="15"
                    color="purple"
                />
                <StatCard
                    title="Teachers"
                    value={totalTeachers}
                    icon={Award}
                    trend="down"
                    trendValue="3"
                    color="orange"
                />
            </div>

            {/* Fee Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Revenue"
                    value={`₹${(stats?.feeStats?.totalRevenue || 0).toLocaleString()}`}
                    icon={TrendingUp}
                    trend="up"
                    trendValue="10"
                    color="emerald"
                />
                <StatCard
                    title="Pending Fees"
                    value={`₹${(stats?.feeStats?.totalPending || 0).toLocaleString()}`}
                    icon={Clock}
                    trend="down"
                    trendValue="5"
                    color="rose"
                />
                <StatCard
                    title="Students Paid"
                    value={stats?.feeStats?.totalStudentsPaid || 0}
                    icon={UserCheck}
                    trend="up"
                    trendValue="12"
                    color="cyan"
                />
                <StatCard
                    title="Payments Pending"
                    value={stats?.feeStats?.totalStudentsPending || 0}
                    icon={UserX}
                    trend="down"
                    trendValue="2"
                    color="amber"
                />
            </div>
            
            {/* Quick Actions for Accounts */}
            {user?.role === 'Accounts' && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                           <TrendingUp className="text-primary-600" size={20} />
                           Accounts Quick Actions
                        </h3>
                    </div>
                    <div className="flex flex-wrap gap-4">
                        <button 
                            onClick={() => navigate('/admin/fees?action=add-structure')}
                            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                        >
                            <Plus size={20} />
                            Add Fee Structure
                        </button>
                        <button 
                            onClick={() => navigate('/admin/fees?action=assign-fee')}
                            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                        >
                            <Plus size={20} />
                            Assign Fee to Student
                        </button>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Role Distribution Chart */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-slate-800">User Distribution by Role</h3>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={roleData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="count" fill="#1d4ed8" radius={[6, 6, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Status Pie Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-6">User Status</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={8}
                                    dataKey="count"
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex justify-center space-x-6 -mt-8">
                            {statusData.map((item, i) => (
                                <div key={i} className="text-center">
                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{item.name}</div>
                                    <div className="text-lg font-bold" style={{ color: item.color }}>{item.count}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Announcements Widget */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full lg:col-span-3">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <Megaphone size={20} className="text-orange-500" />
                            Platform Announcements
                        </h2>
                        <button
                            onClick={() => navigate('/admin/announcements')}
                            className="px-4 py-2 bg-orange-500 text-white text-xs font-semibold rounded-lg hover:bg-orange-600 transition-colors"
                        >
                            Manage Announcements
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {announcements.length > 0 ? announcements.slice(0, 6).map((ann, index) => (
                            <div key={index} className="p-4 rounded-lg bg-orange-50/50 border border-orange-100">
                                <div className="flex justify-between items-start">
                                    <h4 className="text-sm font-semibold text-gray-800 line-clamp-1">{ann.title}</h4>
                                    <span className="text-xs text-gray-400 whitespace-nowrap ml-2">{new Date(ann.createdAt).toLocaleDateString()}</span>
                                </div>
                                <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-orange-100 text-orange-600 border border-orange-200">{ann.type}</span>
                                <p className="text-xs text-gray-600 mt-1.5 line-clamp-2">{ann.content}</p>
                            </div>
                        )) : (
                            <div className="col-span-3 flex flex-col items-center justify-center p-8 text-gray-400 text-sm border-2 border-dashed border-gray-100 rounded-xl">
                                <Megaphone size={24} className="mb-2 opacity-50 text-orange-400" />
                                No active announcements running
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* All Users Table */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-800">All Users ({totalUsers})</h3>
                    <button
                        onClick={() => navigate('/admin/users')}
                        className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Manage Users
                    </button>
                </div>

                {usersLoading ? (
                    <div className="flex items-center justify-center h-32">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-3 px-4 font-medium text-gray-700">Name</th>
                                    <th className="text-left py-3 px-4 font-medium text-gray-700">Email</th>
                                    <th className="text-left py-3 px-4 font-medium text-gray-700">Role</th>
                                    <th className="text-left py-3 px-4 font-medium text-gray-700">Department</th>
                                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users?.map((user, index) => (
                                    <tr key={user._id} className={`border-b border-gray-100 ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                                        <td className="py-3 px-4">
                                            <div className="font-medium text-gray-900">{user.name}</div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="text-gray-600">{user.email}</div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.role === 'Student' ? 'bg-blue-100 text-blue-800' :
                                                user.role === 'Teacher' ? 'bg-green-100 text-green-800' :
                                                    user.role === 'HOD' ? 'bg-purple-100 text-purple-800' :
                                                        user.role === 'Principal' ? 'bg-yellow-100 text-yellow-800' :
                                                            user.role === 'PlacementOfficer' ? 'bg-red-100 text-red-800' :
                                                                'bg-gray-100 text-gray-800'
                                                }`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="text-gray-600">
                                                {(user.department && typeof user.department === 'object') ? user.department.name : (user.department || 'N/A')}
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                }`}>
                                                {user.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {users?.length === 0 && (
                            <div className="text-center py-8 text-gray-500">
                                No users found. Create some users to see them here.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardOverview;
