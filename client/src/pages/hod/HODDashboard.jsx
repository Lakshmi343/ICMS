import React from 'react';
import {
    Users,
    BookOpen,
    TrendingUp,
    CheckCircle,
    AlertCircle,
    FileText,
    Calendar,
    Megaphone,
    Clock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const HODDashboard = () => {
    const { token, user } = useAuth();
    const [announcements, setAnnouncements] = React.useState([]);
    const [statsData, setStatsData] = React.useState({ faculty: 0, subjects: 0, students: 0 });

    React.useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [annRes, facultyRes, subjectsRes] = await Promise.all([
                    ApiService.get('/hostel/announcements'),
                    ApiService.getDepartmentTeachers(token),
                    ApiService.getSubjects(token, { department: user?.department?._id || user?.department })
                ]);
                setAnnouncements(annRes.data || []);
                setStatsData({
                    faculty: facultyRes.data?.length || 0,
                    subjects: subjectsRes.data?.length || 0,
                    students: 0
                });
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
            }
        };
        fetchDashboardData();
    }, [token, user?.department]);

    const stats = [
        { title: 'Total Faculty', value: statsData.faculty.toString(), icon: Users, color: 'blue', subtext: 'Active in department' },
        { title: 'Weekly Timetable', value: 'Ready', icon: Clock, color: 'purple', subtext: '6 Periods / Day' },
        { title: 'Pass Percentage', value: '92%', icon: TrendingUp, color: 'green', subtext: '+3% vs last year' },
        { title: 'Department Role', value: 'HOD', icon: AlertCircle, color: 'orange', subtext: typeof user?.department === 'object' ? user.department.name : 'Assigned' },
    ];

    const recentApprovals = [
        { id: 1, type: 'Leave Application', requester: 'Prof. Sharma', date: '2024-02-12', status: 'Pending' },
        { id: 2, type: 'Event Proposal', requester: 'Coding Club', date: '2024-02-11', status: 'Pending' },
        { id: 3, type: 'Syllabus Update', requester: 'Academic Comm.', date: '2024-02-10', status: 'Approved' },
    ];

    return (
        <div className="space-y-8">
            {/* Welcome Section */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-purple-700 p-8 text-white shadow-lg">
                <div className="relative z-10">
                    <p className="text-indigo-200 text-sm font-medium mb-1">Department Portal</p>
                    <h1 className="text-3xl font-black mb-2">{typeof user?.department === 'object' ? user.department.name : 'Department'} Overview</h1>
                    <p className="text-indigo-100 text-lg">Managing faculty and academic excellence</p>
                </div>
                <div className="absolute -right-16 -top-16 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    const colors = {
                        blue: 'bg-blue-50 text-blue-600',
                        purple: 'bg-purple-50 text-purple-600',
                        green: 'bg-green-50 text-green-600',
                        orange: 'bg-orange-50 text-orange-600',
                    };

                    return (
                        <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                            <div className="flex justify-between items-start mb-4">
                                <div className={`p-3 rounded-xl ${colors[stat.color]}`}>
                                    <Icon className="w-6 h-6" />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                                <p className="text-gray-500 text-sm font-medium">{stat.title}</p>
                                <p className="text-xs text-gray-400 mt-2">{stat.subtext}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Pending Approvals */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-gray-900 flex items-center">
                            <CheckCircle className="w-5 h-5 mr-2 text-indigo-600" />
                            Recent Approvals
                        </h2>
                        <button className="text-sm text-indigo-600 font-medium hover:text-indigo-700">View All</button>
                    </div>
                    <div className="space-y-4">
                        {recentApprovals.map((item) => (
                            <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                <div>
                                    <h4 className="font-semibold text-gray-900">{item.type}</h4>
                                    <p className="text-sm text-gray-500">{item.requester} • {item.date}</p>
                                </div>
                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${item.status === 'Pending' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                                    }`}>
                                    {item.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Department Activity */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-gray-900 flex items-center">
                            <Calendar className="w-5 h-5 mr-2 text-indigo-600" />
                            Department Calendar
                        </h2>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-start space-x-4 p-4 rounded-xl border border-gray-100">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex flex-col items-center justify-center text-blue-600 shrink-0">
                                <span className="text-xs font-bold">FEB</span>
                                <span className="text-lg font-bold">15</span>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">Project Review</h4>
                                <p className="text-sm text-gray-600">Final Year Project Presentations</p>
                                <p className="text-xs text-gray-400 mt-1">10:00 AM - Seminar Hall</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-4 p-4 rounded-xl border border-gray-100">
                            <div className="w-12 h-12 bg-purple-100 rounded-lg flex flex-col items-center justify-center text-purple-600 shrink-0">
                                <span className="text-xs font-bold">FEB</span>
                                <span className="text-lg font-bold">20</span>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">Guest Lecture</h4>
                                <p className="text-sm text-gray-600">AI Trends in 2026 by Dr. Smith</p>
                                <p className="text-xs text-gray-400 mt-1">02:00 PM - Auditorium</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Announcements Widget */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full lg:col-span-2 mt-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <Megaphone size={20} className="text-orange-500" />
                            Platform Announcements
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {announcements.length > 0 ? announcements.slice(0, 3).map((ann, index) => (
                            <div key={index} className="p-4 rounded-lg bg-orange-50/50 border border-orange-100">
                                <div className="flex justify-between items-start">
                                    <h4 className="text-sm font-semibold text-gray-800 line-clamp-1">{ann.title}</h4>
                                    <span className="text-xs text-gray-400 whitespace-nowrap ml-2">{new Date(ann.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p className="text-xs text-gray-600 mt-1 line-clamp-2">{ann.message}</p>
                            </div>
                        )) : (
                            <div className="col-span-2 flex flex-col items-center justify-center p-8 text-gray-400 text-sm border-2 border-dashed border-gray-100 rounded-xl">
                                <Megaphone size={24} className="mb-2 opacity-50 text-orange-400" />
                                No active announcements running
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HODDashboard;
