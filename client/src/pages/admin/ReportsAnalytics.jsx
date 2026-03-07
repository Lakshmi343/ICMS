import React, { useState, useEffect } from 'react';
import { Download, Calendar, ArrowUpRight, ArrowDownRight, RefreshCcw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const ReportsAnalytics = () => {
    const { token } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [analyticsData, setAnalyticsData] = useState({
        totalRevenue: 0,
        studentIntake: 0,
        passPercentage: 0,
        activeStaff: 0,
        departmentalDistribution: []
    });

    const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const response = await ApiService.getReportsAnalytics(token);
            if (response.success && response.data) {
                setAnalyticsData(response.data);
            }
            setError(null);
        } catch (err) {
            console.error('Failed to fetch analytics:', err);
            setError('Failed to load reports and analytics data.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const { totalRevenue, studentIntake, passPercentage, activeStaff, departmentalDistribution } = analyticsData;

    // Formatting for display
    const formattedRevenue = `₹${totalRevenue.toLocaleString('en-IN')}`;

    const statCards = [
        { label: "Total Revenue", value: formattedRevenue, change: "+12.5%", trend: "up" },
        { label: "Student Intake", value: studentIntake.toLocaleString(), change: "+5.2%", trend: "up" },
        { label: "Pass Percentage", value: `${passPercentage}%`, change: "-2.1%", trend: "down" },
        { label: "Active Staff", value: activeStaff.toLocaleString(), change: "0%", trend: "neutral" },
    ];

    // Dummy performance growth data based on total revenue trend
    const growthData = [
        { name: '2021', enrolled: Math.round(studentIntake * 0.6), revenue: Math.round(totalRevenue * 0.5) },
        { name: '2022', enrolled: Math.round(studentIntake * 0.7), revenue: Math.round(totalRevenue * 0.65) },
        { name: '2023', enrolled: Math.round(studentIntake * 0.8), revenue: Math.round(totalRevenue * 0.8) },
        { name: '2024', enrolled: Math.round(studentIntake * 0.95), revenue: Math.round(totalRevenue * 0.95) },
        { name: '2025', enrolled: studentIntake, revenue: totalRevenue },
    ];

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
                    <p className="text-slate-500">Deep insights into institutional performance and academic trends.</p>
                </div>
                <div className="flex space-x-3">
                    <button onClick={fetchAnalytics} className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold px-4 py-2.5 rounded-xl flex items-center space-x-2 text-sm shadow-sm transition-colors">
                        <RefreshCcw size={18} className={loading ? "animate-spin" : ""} />
                        <span>Refresh</span>
                    </button>
                    <button className="bg-white border border-slate-200 text-slate-700 font-bold px-4 py-2.5 rounded-xl flex items-center space-x-2 text-sm shadow-sm">
                        <Calendar size={18} />
                        <span>Last 30 Days</span>
                    </button>
                    <button className="btn-primary flex items-center space-x-2 px-6">
                        <Download size={18} />
                        <span>Export PDF</span>
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl font-medium border border-red-100">
                    {error}
                </div>
            )}

            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</div>
                        <div className="flex items-end justify-between">
                            <div className="text-2xl font-black text-slate-900">{stat.value}</div>
                            <div className={`text-xs font-bold flex items-center mb-0.5 ${stat.trend === 'up' ? 'text-green-600' :
                                    stat.trend === 'down' ? 'text-red-600' : 'text-slate-400'
                                }`}>
                                {stat.trend === 'up' && <ArrowUpRight size={14} />}
                                {stat.trend === 'down' && <ArrowDownRight size={14} />}
                                <span>{stat.change}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Institutional Growth Chart (Bar Chart) */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm min-h-[400px] flex flex-col space-y-4">
                    <div>
                        <h3 className="text-xl font-extrabold text-slate-800">Growth Metrics</h3>
                        <p className="text-slate-400 text-sm">Visualizing student enrollment patterns.</p>
                    </div>

                    <div className="flex-1 w-full min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={growthData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                                <YAxis yAxisId="left" orientation="left" stroke="#4f46e5" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                                <RechartsTooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    cursor={{ fill: '#f1f5f9' }}
                                />
                                <Legend />
                                <Bar yAxisId="left" name="Students Enrolled" dataKey="enrolled" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Departmental Distribution Chart (Pie Chart) */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm min-h-[400px] flex flex-col space-y-4">
                    <div>
                        <h3 className="text-xl font-extrabold text-slate-800">Departmental Distribution</h3>
                        <p className="text-slate-400 text-sm">Allocation of active students across departments.</p>
                    </div>

                    <div className="flex-1 w-full min-h-[300px] flex items-center justify-center">
                        {departmentalDistribution && departmentalDistribution.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={departmentalDistribution}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        outerRadius={110}
                                        innerRadius={60}
                                        fill="#8884d8"
                                        dataKey="value"
                                        paddingAngle={2}
                                    >
                                        {departmentalDistribution.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: '20px' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="text-center text-slate-400">
                                <p>No departmental data available</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportsAnalytics;
