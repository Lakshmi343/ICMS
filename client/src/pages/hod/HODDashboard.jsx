import React, { useState, useEffect } from 'react';
import {
    Users, BookOpen, TrendingUp, AlertCircle, FileText, Calendar,
    Megaphone, Clock, CheckCircle2, Send, BarChart3, GraduationCap,
    Activity, ArrowRight, Loader2, RefreshCw, Award, ShieldAlert
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ icon: Icon, label, value, sub, color, loading }) => {
    const colors = {
        blue:    { bg: 'bg-blue-50',    icon: 'text-blue-600',    ring: 'ring-blue-100',    val: 'text-blue-700' },
        indigo:  { bg: 'bg-indigo-50',  icon: 'text-indigo-600',  ring: 'ring-indigo-100',  val: 'text-indigo-700' },
        emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', ring: 'ring-emerald-100', val: 'text-emerald-700' },
        amber:   { bg: 'bg-amber-50',   icon: 'text-amber-600',   ring: 'ring-amber-100',   val: 'text-amber-700' },
        rose:    { bg: 'bg-rose-50',    icon: 'text-rose-600',    ring: 'ring-rose-100',    val: 'text-rose-700' },
        purple:  { bg: 'bg-purple-50',  icon: 'text-purple-600',  ring: 'ring-purple-100',  val: 'text-purple-700' },
    };
    const c = colors[color] || colors.indigo;
    return (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-lg transition-all group">
            <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-2xl ${c.bg} ring-4 ${c.ring}`}>
                    <Icon className={`w-5 h-5 ${c.icon}`} />
                </div>
            </div>
            {loading ? (
                <div className="h-8 w-20 bg-slate-100 rounded-lg animate-pulse mb-2" />
            ) : (
                <div className={`text-3xl font-black ${c.val} mb-1`}>{value}</div>
            )}
            <p className="text-sm font-bold text-slate-700">{label}</p>
            <p className="text-xs text-slate-400 mt-1">{sub}</p>
        </div>
    );
};

const HODDashboard = () => {
    const { token, user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [announcements, setAnnouncements] = useState([]);
    const [recentTasks, setRecentTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchAll = async (showRefresh = false) => {
        if (showRefresh) setRefreshing(true);
        else setLoading(true);
        try {
            const [statsRes, tasksRes, annRes] = await Promise.all([
                ApiService.getHODDashboardStats(token),
                ApiService.getHODTasks(token),
                ApiService.get('/announcements').catch(() => ({ data: [] })),
            ]);
            setStats(statsRes.data);
            setRecentTasks((tasksRes.data || []).slice(0, 5));
            setAnnouncements(annRes.data || []);
        } catch (err) {
            console.error('HOD Dashboard fetch error:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { fetchAll(); }, [token]);

    const deptName = typeof user?.department === 'object' ? user?.department?.name : 'Department';
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    const statusColor = (status) => {
        switch (status) {
            case 'Completed': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'Submitted': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
            case 'Rejected': return 'bg-rose-50 text-rose-700 border-rose-100';
            default: return 'bg-amber-50 text-amber-700 border-amber-100';
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">

            {/* Hero Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-700 p-8 text-white shadow-2xl shadow-indigo-200">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <p className="text-indigo-200 text-sm font-bold uppercase tracking-widest mb-2">HOD Portal • {today}</p>
                        <h1 className="text-4xl font-black mb-2 leading-tight">
                            {deptName} Overview
                        </h1>
                        <p className="text-indigo-100 text-base font-medium">Welcome back, {user?.name?.split(' ')[0] || 'HOD'}. Here's your department at a glance.</p>
                    </div>
                    <button
                        onClick={() => fetchAll(true)}
                        className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-3 rounded-2xl font-bold text-sm transition-all backdrop-blur-sm"
                    >
                        <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>
                </div>
                <div className="absolute -right-20 -top-20 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -left-10 -bottom-20 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
            </div>

            {/* Live Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <StatCard icon={Users}        label="Faculty"        value={stats?.facultyCount ?? '-'}    sub="Active teachers"       color="blue"    loading={loading} />
                <StatCard icon={GraduationCap} label="Students"      value={stats?.studentCount ?? '-'}    sub="Enrolled"              color="indigo"  loading={loading} />
                <StatCard icon={Activity}     label="Avg Attendance" value={stats ? `${stats.avgAttendance}%` : '-'} sub="Department avg"  color="emerald" loading={loading} />
                <StatCard icon={Award}        label="Avg Marks"      value={stats ? `${stats.avgMarks}%` : '-'}     sub="Internal marks avg" color="purple" loading={loading} />
                <StatCard icon={ShieldAlert}  label="At Risk"        value={stats?.atRiskCount ?? '-'}     sub="Below 75% attendance"  color="rose"    loading={loading} />
                <StatCard icon={FileText}     label="My Tasks"       value={stats?.taskStats?.total ?? '-'} sub={`${stats?.taskStats?.pending ?? 0} pending`} color="amber" loading={loading} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Task Summary */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-indigo-500" />
                            Recent Tasks
                        </h2>
                        <button
                            onClick={() => navigate('/hod/tasks')}
                            className="text-xs font-black text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-all"
                        >
                            Manage All <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {/* Task Status Pills */}
                    {stats && (
                        <div className="grid grid-cols-3 gap-3 mb-6">
                            <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 text-center">
                                <div className="text-2xl font-black text-amber-700">{stats.taskStats.pending}</div>
                                <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest mt-1">Pending</div>
                            </div>
                            <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100 text-center">
                                <div className="text-2xl font-black text-indigo-700">{stats.taskStats.submitted}</div>
                                <div className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-1">In Review</div>
                            </div>
                            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-center">
                                <div className="text-2xl font-black text-emerald-700">{stats.taskStats.completed}</div>
                                <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mt-1">Completed</div>
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <div className="space-y-3">
                            {[1,2,3].map(i => <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />)}
                        </div>
                    ) : recentTasks.length === 0 ? (
                        <div className="py-12 text-center border-2 border-dashed border-slate-100 rounded-2xl">
                            <FileText className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                            <p className="text-slate-400 font-bold">No tasks assigned yet</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {recentTasks.map(task => (
                                <div key={task._id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/30 transition-all">
                                    <div className="min-w-0">
                                        <p className="font-bold text-slate-900 truncate">{task.title}</p>
                                        <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                                            <Users className="w-3 h-3" /> {task.assignedTo?.name || 'Unknown'} •
                                            <Calendar className="w-3 h-3" /> Due {new Date(task.dueDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <span className={`ml-4 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border shrink-0 ${statusColor(task.status)}`}>
                                        {task.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick Links + Announcements */}
                <div className="space-y-6">
                    {/* Quick Nav */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                        <h2 className="text-base font-black text-slate-900 mb-4">Quick Access</h2>
                        <div className="space-y-2">
                            {[
                                { label: 'Academic Monitoring', icon: BarChart3, path: '/hod/academics', color: 'indigo' },
                                { label: 'Faculty Management', icon: Users, path: '/hod/faculty', color: 'blue' },
                                { label: 'Student Performance', icon: TrendingUp, path: '/hod/performance', color: 'emerald' },
                                { label: 'Assign Task', icon: Send, path: '/hod/tasks', color: 'purple' },
                            ].map(item => {
                                const Icon = item.icon;
                                const colorMap = {
                                    indigo: 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100',
                                    blue: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
                                    emerald: 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100',
                                    purple: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
                                };
                                return (
                                    <button
                                        key={item.path}
                                        onClick={() => navigate(item.path)}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${colorMap[item.color]}`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {item.label}
                                        <ArrowRight className="w-3.5 h-3.5 ml-auto opacity-50" />
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Announcements */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                        <h2 className="text-base font-black text-slate-900 flex items-center gap-2 mb-4">
                            <Megaphone className="w-4 h-4 text-orange-500" /> Announcements
                        </h2>
                        {announcements.length === 0 ? (
                            <div className="text-center py-6 border-2 border-dashed border-slate-100 rounded-xl">
                                <Megaphone className="w-6 h-6 text-slate-200 mx-auto mb-2" />
                                <p className="text-xs text-slate-400 font-bold">No active announcements</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {announcements.slice(0, 3).map((ann, i) => (
                                    <div key={i} className="p-3 bg-orange-50/50 border border-orange-100 rounded-xl">
                                        <p className="text-sm font-bold text-slate-800 line-clamp-1">{ann.title}</p>
                                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{ann.message}</p>
                                        <p className="text-[10px] text-orange-400 font-bold mt-1">{new Date(ann.createdAt).toLocaleDateString()}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* At-Risk Alert */}
            {stats && stats.atRiskCount > 0 && (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-rose-100 rounded-2xl">
                            <ShieldAlert className="w-6 h-6 text-rose-600" />
                        </div>
                        <div>
                            <p className="font-black text-rose-800 text-lg">
                                {stats.atRiskCount} Student{stats.atRiskCount > 1 ? 's' : ''} Below Attendance Threshold
                            </p>
                            <p className="text-rose-500 text-sm font-medium mt-0.5">These students have attendance below 75% and require attention.</p>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate('/hod/academics')}
                        className="shrink-0 bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md shadow-rose-200"
                    >
                        View Report
                    </button>
                </div>
            )}
        </div>
    );
};

export default HODDashboard;
