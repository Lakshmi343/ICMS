import React from 'react';
import {
    Users,
    GraduationCap,
    TrendingUp,
    Building2,
    PieChart,
    Activity,
    Megaphone
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const PrincipalDashboard = () => {
    const { token } = useAuth();
    const [announcements, setAnnouncements] = React.useState([]);

    React.useEffect(() => {
        const fetchAnnouncements = async () => {
            try {
                const response = await ApiService.get('/hostel/announcements');
                setAnnouncements(response.data || []);
            } catch (error) {
                console.error('Failed to fetch announcements:', error);
            }
        };
        fetchAnnouncements();
    }, []);

    const stats = [
        { title: 'Total Students', value: '2,450', icon: GraduationCap, color: 'blue', subtext: '98% retention' },
        { title: 'Faculty Members', value: '145', icon: Users, color: 'purple', subtext: '15 depts' },
        { title: 'Campus Placment', value: '88%', icon: PieChart, color: 'green', subtext: '+5% YoY' },
        { title: 'Avg Attendance', value: '92%', icon: Activity, color: 'orange', subtext: 'Institution wide' },
    ];

    return (
        <div className="space-y-8">
            {/* Welcome Section */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-700 to-pink-800 p-8 text-white shadow-lg">
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold mb-2">Institution Overview</h1>
                    <p className="text-red-100 text-lg">Executive Summary & Strategic Insights</p>
                </div>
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
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-6">Department Performance</h2>
                    <div className="space-y-4">
                        <div className="group">
                            <div className="flex justify-between text-sm mb-1">
                                <span className="font-medium text-gray-700">Computer Science</span>
                                <span className="text-gray-500">94%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div className="bg-indigo-600 h-2 rounded-full" style={{ width: '94%' }}></div>
                            </div>
                        </div>
                        <div className="group">
                            <div className="flex justify-between text-sm mb-1">
                                <span className="font-medium text-gray-700">Electronics</span>
                                <span className="text-gray-500">88%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div className="bg-purple-600 h-2 rounded-full" style={{ width: '88%' }}></div>
                            </div>
                        </div>
                        <div className="group">
                            <div className="flex justify-between text-sm mb-1">
                                <span className="font-medium text-gray-700">Mechanical</span>
                                <span className="text-gray-500">82%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div className="bg-orange-600 h-2 rounded-full" style={{ width: '82%' }}></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Announcements Widget */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full lg:col-span-1 mt-8 lg:mt-0">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <Megaphone size={20} className="text-orange-500" />
                            Platform Announcements
                        </h2>
                    </div>
                    <div className="flex flex-col gap-4">
                        {announcements.length > 0 ? announcements.slice(0, 3).map((ann, index) => (
                            <div key={index} className="p-4 rounded-lg bg-orange-50/50 border border-orange-100">
                                <div className="flex justify-between items-start">
                                    <h4 className="text-sm font-semibold text-gray-800 line-clamp-1">{ann.title}</h4>
                                    <span className="text-xs text-gray-400 whitespace-nowrap ml-2">{new Date(ann.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p className="text-xs text-gray-600 mt-1 line-clamp-2">{ann.message}</p>
                            </div>
                        )) : (
                            <div className="flex flex-col items-center justify-center p-8 text-gray-400 text-sm border-2 border-dashed border-gray-100 rounded-xl h-full">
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

export default PrincipalDashboard;
