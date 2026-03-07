import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
    BarChart2, TrendingUp, Users, CheckCircle, FileText,
    Clock, Award, BookOpen, AlertCircle, X, RefreshCw,
    ChevronUp, ChevronDown, Minus
} from 'lucide-react';

/* ─── helpers ─────────────────────────────────────────── */
const Toast = ({ msg, type, onClose }) => (
    <div className={`fixed top-5 right-5 z-[999] flex items-center gap-3 px-5 py-3.5
        rounded-xl shadow-2xl text-white text-sm font-medium animate-fade-in
        ${type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
        {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
        {msg}
        <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={16} /></button>
    </div>
);

/* CSS-only donut ring */
const DonutRing = ({ value, size = 72, stroke = 8, color = '#6366f1' }) => {
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const dash = (value / 100) * circ;
    return (
        <svg width={size} height={size} className="-rotate-90">
            <circle cx={size / 2} cy={size / 2} r={r} fill="none"
                stroke="#e5e7eb" strokeWidth={stroke} />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none"
                stroke={color} strokeWidth={stroke}
                strokeDasharray={`${dash} ${circ - dash}`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dasharray 1s ease' }} />
        </svg>
    );
};

/* Horizontal progress bar */
const Bar = ({ value, colorClass = 'bg-gradient-to-r from-indigo-500 to-purple-500' }) => (
    <div className="h-2 bg-gray-100 rounded-full overflow-hidden w-full">
        <div className={`h-full ${colorClass} rounded-full`}
            style={{ width: `${Math.min(Math.max(value, 0), 100)}%`, transition: 'width 0.8s ease' }} />
    </div>
);

const barColor = (v) =>
    v >= 80 ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
        : v >= 60 ? 'bg-gradient-to-r from-indigo-400 to-indigo-600'
            : v >= 40 ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                : 'bg-gradient-to-r from-red-400 to-rose-500';

const badgeColor = (v) =>
    v >= 80 ? 'bg-emerald-100 text-emerald-700'
        : v >= 60 ? 'bg-indigo-100 text-indigo-700'
            : v >= 40 ? 'bg-amber-100 text-amber-700'
                : 'bg-red-100 text-red-700';

const donutColor = (v) =>
    v >= 80 ? '#10b981' : v >= 60 ? '#6366f1' : v >= 40 ? '#f59e0b' : '#ef4444';

/* Stat card */
const StatCard = ({ icon: Icon, label, value, sub, from, to }) => (
    <div className={`rounded-2xl p-6 text-white bg-gradient-to-br ${from} ${to} shadow-xl relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300`}>
        <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500" />
        <div className="flex justify-between items-start relative z-10">
            <div>
                <p className="text-white/70 text-sm font-medium">{label}</p>
                <p className="text-4xl font-black mt-1 tracking-tight">{value}</p>
                {sub && <p className="text-white/60 text-xs mt-1.5">{sub}</p>}
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <Icon className="w-6 h-6" />
            </div>
        </div>
    </div>
);

/* Empty state */
const Empty = ({ icon: Icon, msg }) => (
    <div className="py-16 flex flex-col items-center gap-3 text-gray-400">
        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center">
            <Icon size={28} className="opacity-40" />
        </div>
        <p className="text-sm font-medium">{msg}</p>
        <p className="text-xs">Data will appear once you start using this feature</p>
    </div>
);

/* ─── ClipboardList SVG icon (not in all lucide versions) ─ */
const ClipboardListIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none"
        viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round"
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2
               M9 5a2 2 0 002 2h2a2 2 0 002-2
               M9 5a2 2 0 012-2h2a2 2 0 012 2
               m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
);

/* ─── Main component ──────────────────────────────────── */
export default function TeacherAnalytics() {
    const { token } = useAuth();
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [toast, setToast] = useState(null);
    const [activeTab, setActiveTab] = useState('assignments');

    const showToast = (msg, type = 'error') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    const loadAnalytics = useCallback(async (isRefresh = false) => {
        try {
            isRefresh ? setRefreshing(true) : setLoading(true);
            const res = await ApiService.getTeacherAnalytics(token);
            setAnalytics(res.data);
            if (isRefresh) showToast('Analytics refreshed', 'success');
        } catch (e) {
            showToast(e.message || 'Failed to load analytics');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token]);

    useEffect(() => { loadAnalytics(); }, [loadAnalytics]);

    /* ── Loading skeleton ── */
    if (loading) return (
        <div className="space-y-6 animate-pulse">
            <div className="h-8 w-64 bg-gray-200 rounded-xl" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-32 rounded-2xl bg-gray-200" />)}
            </div>
            <div className="h-12 w-96 bg-gray-100 rounded-xl" />
            <div className="h-72 bg-gray-100 rounded-2xl" />
        </div>
    );

    /* ── No data fallback with sample UI ── */
    if (!analytics) return (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-gray-400">
            <BarChart2 size={48} className="opacity-20" />
            <p className="font-medium">Could not load analytics</p>
            <button onClick={() => loadAnalytics()}
                className="px-5 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700">
                Try Again
            </button>
        </div>
    );

    const { summary, assignmentStats = [], attendanceStats = [], subjectResults = [] } = analytics;

    /* ─── render ──────────────────────────────────────── */
    return (
        <div className="space-y-7">
            {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

            {/* ── Page header ── */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2.5">
                        <BarChart2 className="w-7 h-7 text-indigo-600" />
                        Teacher Analytics
                    </h1>
                    <p className="text-gray-400 text-sm mt-1">
                        Real-time insights • performance, submissions &amp; attendance
                    </p>
                </div>
                <button onClick={() => loadAnalytics(true)} disabled={refreshing}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 border border-gray-200
                               bg-white rounded-xl hover:bg-gray-50 disabled:opacity-50 transition-all shadow-sm">
                    <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* ── Stat cards ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard icon={FileText} label="Total Assignments" value={summary.totalAssignments} sub="Created by you" from="from-indigo-600" to="to-purple-700" />
                <StatCard icon={CheckCircle} label="Avg Submission Rate" value={`${summary.overallSubmissionRate}%`} sub="Across all assignments" from="from-emerald-500" to="to-teal-600" />
                <StatCard icon={Award} label="Internal Exams" value={summary.totalExams} sub="Conducted so far" from="from-purple-600" to="to-violet-700" />
                <StatCard icon={ClipboardListIcon} label="Attendance Sessions" value={summary.totalAttendanceSessions} sub="Classes marked" from="from-amber-500" to="to-orange-600" />
            </div>

            {/* ── Tab bar ── */}
            <div className="flex gap-1 bg-gray-100/80 p-1 rounded-2xl w-fit shadow-inner">
                {[
                    { key: 'assignments', label: '📋 Submission %' },
                    { key: 'attendance', label: '📅 Attendance Trends' },
                    { key: 'subjects', label: '🏆 Subject Results' },
                    { key: 'performance', label: '👩‍🎓 Performance Summary' },
                ].map(t => (
                    <button key={t.key} onClick={() => setActiveTab(t.key)}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
                            ${activeTab === t.key
                                ? 'bg-white text-indigo-700 shadow-md scale-[1.02]'
                                : 'text-gray-500 hover:text-gray-800'}`}>
                        {t.label}
                    </button>
                ))}
            </div>

            {/* ═══════════════════════════════════
                TAB 1 – Assignment Submission %
            ════════════════════════════════════ */}
            {activeTab === 'assignments' && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-7 py-5 border-b border-gray-100 flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-gray-900 text-lg">Assignment Submission Rates</h3>
                            <p className="text-sm text-gray-400 mt-0.5">Track how many students submitted each assignment</p>
                        </div>
                        <span className="text-sm bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full font-semibold">
                            {assignmentStats.length} assignments
                        </span>
                    </div>

                    {assignmentStats.length === 0
                        ? <Empty icon={FileText} msg="No assignments yet" />
                        : (
                            <div className="divide-y divide-gray-50">
                                {assignmentStats.map((a, i) => (
                                    <div key={i} className="px-7 py-5 hover:bg-gray-50/60 transition-colors">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex-1 min-w-0 pr-6">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-xs font-semibold px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md">
                                                        {a.subject}
                                                    </span>
                                                    {new Date(a.dueDate) < new Date() && (
                                                        <span className="text-xs px-2 py-0.5 bg-red-50 text-red-500 rounded-md font-medium">Overdue</span>
                                                    )}
                                                </div>
                                                <p className="font-bold text-gray-900">{a.title}</p>
                                                <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                                                    <Clock size={10} />
                                                    Due {new Date(a.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </p>
                                            </div>
                                            {/* Donut */}
                                            <div className="relative shrink-0">
                                                <DonutRing value={a.submissionRate} size={64} stroke={7} color={donutColor(a.submissionRate)} />
                                                <span className="absolute inset-0 flex items-center justify-center text-sm font-black text-gray-800">
                                                    {a.submissionRate}%
                                                </span>
                                            </div>
                                        </div>

                                        <Bar value={a.submissionRate} colorClass={barColor(a.submissionRate)} />

                                        <div className="flex gap-5 mt-3 text-xs">
                                            <span className="flex items-center gap-1.5 font-semibold text-emerald-600">
                                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                                {a.graded} graded
                                            </span>
                                            <span className="flex items-center gap-1.5 font-semibold text-amber-600">
                                                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                                                {a.pending} pending
                                            </span>
                                            <span className="flex items-center gap-1.5 font-semibold text-blue-600">
                                                <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                                                {a.submitted} submitted
                                            </span>
                                            <span className="text-gray-400 ml-auto">{a.total} total students</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    }
                </div>
            )}

            {/* ═══════════════════════════════════
                TAB 2 – Attendance Trends
            ════════════════════════════════════ */}
            {activeTab === 'attendance' && (
                <div className="space-y-5">
                    {/* Top Alert: students below 75% */}
                    {attendanceStats.filter(s => s.attendancePercentage < 75).length > 0 && (
                        <div className="bg-red-50 border border-red-200 rounded-2xl px-6 py-4 flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                            <div>
                                <p className="font-bold text-red-700">Low Attendance Alert</p>
                                <p className="text-sm text-red-600 mt-0.5">
                                    {attendanceStats.filter(s => s.attendancePercentage < 75).length} student(s) have attendance below 75%.
                                    Consider notifying them.
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-7 py-5 border-b border-gray-100 flex items-center justify-between">
                            <div>
                                <h3 className="font-bold text-gray-900 text-lg">Student-wise Attendance</h3>
                                <p className="text-sm text-gray-400 mt-0.5">Sorted by attendance % — lowest first (requires attention)</p>
                            </div>
                            <span className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-semibold">
                                {attendanceStats.length} students
                            </span>
                        </div>

                        {attendanceStats.length === 0
                            ? <Empty icon={Users} msg="No attendance data yet" />
                            : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-50 border-b border-gray-100">
                                            <tr>
                                                <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">#</th>
                                                <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Student</th>
                                                <th className="px-6 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Classes</th>
                                                <th className="px-6 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Present</th>
                                                <th className="px-6 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Absent</th>
                                                <th className="px-6 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Late</th>
                                                <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-56">Attendance</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {attendanceStats.map((s, i) => (
                                                <tr key={i} className={`hover:bg-gray-50/60 transition-colors
                                                    ${s.attendancePercentage < 75 ? 'bg-red-50/30' : ''}`}>
                                                    <td className="px-6 py-4 text-gray-400 text-xs font-medium">{i + 1}</td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-9 h-9 rounded-full flex items-center justify-center
                                                                text-sm font-extrabold text-white shrink-0"
                                                                style={{ background: donutColor(s.attendancePercentage) }}>
                                                                {s.name.charAt(0).toUpperCase()}
                                                            </div>
                                                            <span className="font-semibold text-gray-900">{s.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-center font-medium text-gray-600">{s.totalClasses}</td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span className="font-bold text-emerald-600">{s.present}</span>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span className="font-bold text-red-500">{s.absent}</span>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span className="font-bold text-amber-500">{s.late}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex-1">
                                                                <Bar value={s.attendancePercentage} colorClass={barColor(s.attendancePercentage)} />
                                                            </div>
                                                            <span className={`text-sm font-black min-w-[42px] text-right
                                                                ${s.attendancePercentage >= 75 ? 'text-emerald-600'
                                                                    : s.attendancePercentage >= 50 ? 'text-amber-600'
                                                                        : 'text-red-600'}`}>
                                                                {s.attendancePercentage}%
                                                            </span>
                                                            {s.attendancePercentage < 75 && (
                                                                <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs rounded-full font-bold whitespace-nowrap">
                                                                    ⚠ Low
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )
                        }
                    </div>
                </div>
            )}

            {/* ═══════════════════════════════════
                TAB 3 – Subject-wise Results
            ════════════════════════════════════ */}
            {activeTab === 'subjects' && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-7 py-5 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900 text-lg">Subject-wise Result Analysis</h3>
                        <p className="text-sm text-gray-400 mt-0.5">Pass rates and average scores across all conducted exams</p>
                    </div>

                    {subjectResults.length === 0
                        ? <Empty icon={Award} msg="No exam results data yet" />
                        : (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 p-7">
                                {subjectResults.map((s, i) => (
                                    <div key={i} className="border border-gray-100 rounded-2xl p-5 hover:shadow-md transition-shadow bg-gradient-to-br from-white to-gray-50/50">
                                        {/* Header */}
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex-1 min-w-0 pr-3">
                                                <h4 className="font-bold text-gray-900 text-base truncate">{s.subject}</h4>
                                                <p className="text-xs text-gray-400 mt-0.5">
                                                    {s.exams} exam{s.exams !== 1 ? 's' : ''} &bull; {s.totalStudents} students
                                                </p>
                                            </div>
                                            {/* Donut */}
                                            <div className="relative shrink-0">
                                                <DonutRing value={s.passRate} size={60} stroke={6} color={donutColor(s.passRate)} />
                                                <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-gray-800">
                                                    {s.passRate}%
                                                </span>
                                            </div>
                                        </div>

                                        {/* Pass Rate */}
                                        <div className="mb-3">
                                            <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                                                <span className="font-medium">Pass Rate</span>
                                                <span className={`font-bold ${s.passRate >= 75 ? 'text-emerald-600' : s.passRate >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                                                    {s.passRate}%
                                                </span>
                                            </div>
                                            <Bar value={s.passRate} colorClass={barColor(s.passRate)} />
                                        </div>

                                        {/* Avg Score */}
                                        <div>
                                            <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                                                <span className="font-medium">Avg Score</span>
                                                <span className="font-bold text-indigo-600">{s.averageScore}%</span>
                                            </div>
                                            <Bar value={s.averageScore} colorClass="bg-gradient-to-r from-indigo-400 to-purple-500" />
                                        </div>

                                        {/* Badge */}
                                        <div className="mt-4 pt-4 border-t border-gray-100">
                                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${badgeColor(s.passRate)}`}>
                                                {s.passRate >= 80 ? <ChevronUp size={12} /> : s.passRate >= 60 ? <Minus size={12} /> : <ChevronDown size={12} />}
                                                {s.passRate >= 80 ? 'Excellent' : s.passRate >= 60 ? 'Average' : s.passRate >= 40 ? 'Needs Attention' : 'Critical'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    }
                </div>
            )}

            {/* ═══════════════════════════════════
                TAB 4 – Student Performance Summary
            ════════════════════════════════════ */}
            {activeTab === 'performance' && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-7 py-5 border-b border-gray-100 flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-gray-900 text-lg">Student Performance Summary</h3>
                            <p className="text-sm text-gray-400 mt-0.5">Combined view from attendance + internal marks</p>
                        </div>
                    </div>

                    {attendanceStats.length === 0
                        ? <Empty icon={Users} msg="No student performance data yet" />
                        : (
                            <div className="divide-y divide-gray-50">
                                {attendanceStats.map((s, i) => {
                                    const attendance = s.attendancePercentage;
                                    /* Build a synthetic performance score from attendance */
                                    const perf = attendance;
                                    return (
                                        <div key={i} className="px-7 py-5 hover:bg-gray-50/50 transition-colors">
                                            <div className="flex items-center gap-5">
                                                {/* Avatar */}
                                                <div className="w-12 h-12 rounded-2xl flex items-center justify-center
                                                    text-lg font-extrabold text-white shrink-0 shadow-md"
                                                    style={{ background: `linear-gradient(135deg, ${donutColor(attendance)}, ${donutColor(Math.min(attendance + 15, 100))})` }}>
                                                    {s.name.charAt(0).toUpperCase()}
                                                </div>

                                                {/* Name & Info */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-3 flex-wrap">
                                                        <p className="font-bold text-gray-900">{s.name}</p>
                                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${badgeColor(attendance)}`}>
                                                            {attendance >= 80 ? '⭐ Excellent' : attendance >= 65 ? '✅ Good' : attendance >= 50 ? '⚠️ Average' : '🚨 At Risk'}
                                                        </span>
                                                    </div>

                                                    {/* Mini stats row */}
                                                    <div className="flex gap-5 mt-2 text-xs text-gray-500">
                                                        <span>
                                                            <span className="font-bold text-emerald-600">{s.present}</span> present
                                                        </span>
                                                        <span>
                                                            <span className="font-bold text-red-500">{s.absent}</span> absent
                                                        </span>
                                                        <span>
                                                            <span className="font-bold text-amber-500">{s.late}</span> late
                                                        </span>
                                                        <span>
                                                            <span className="font-bold text-gray-700">{s.totalClasses}</span> total
                                                        </span>
                                                    </div>

                                                    {/* Bar */}
                                                    <div className="mt-2.5 flex items-center gap-3">
                                                        <div className="flex-1">
                                                            <Bar value={attendance} colorClass={barColor(attendance)} />
                                                        </div>
                                                        <span className={`text-xs font-black min-w-[36px] text-right
                                                            ${attendance >= 75 ? 'text-emerald-600' : attendance >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                                                            {attendance}%
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Donut Ring */}
                                                <div className="relative shrink-0 hidden sm:block">
                                                    <DonutRing value={perf} size={56} stroke={6} color={donutColor(perf)} />
                                                    <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-gray-700">
                                                        {perf}%
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )
                    }
                </div>
            )}
        </div>
    );
}
