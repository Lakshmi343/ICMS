import React, { useState, useEffect, useMemo } from 'react';
import {
    BarChart3, Download, Search, Filter, GraduationCap, Calendar,
    BookOpen, Mail, ArrowUpRight, ChevronDown, Loader2, AlertTriangle,
    CheckCircle2, Activity, Award, Users, RefreshCw, ShieldAlert,
    TrendingUp, Eye, X
} from 'lucide-react';
import ApiService from '../../services/api';
import { useAuth } from '../../context/AuthContext';

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
const pct = (val) => `${val}%`;

const AttBar = ({ value, size = 'md' }) => {
    const color = value >= 75 ? 'bg-emerald-500' : value >= 60 ? 'bg-amber-500' : 'bg-rose-500';
    const h = size === 'sm' ? 'h-1' : 'h-1.5';
    return (
        <div className={`w-full bg-slate-100 rounded-full ${h} overflow-hidden mt-1`}>
            <div className={`${h} rounded-full ${color} transition-all duration-700`} style={{ width: `${Math.min(value, 100)}%` }} />
        </div>
    );
};

const StatusBadge = ({ att, marks }) => {
    if (att < 75) return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tight bg-rose-50 text-rose-600 border border-rose-100">
            <AlertTriangle className="w-2.5 h-2.5" /> Low Attendance
        </span>
    );
    if (marks < 40) return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tight bg-amber-50 text-amber-600 border border-amber-100">
            <ShieldAlert className="w-2.5 h-2.5" /> At Risk
        </span>
    );
    return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tight bg-emerald-50 text-emerald-600 border border-emerald-100">
            <CheckCircle2 className="w-2.5 h-2.5" /> On Track
        </span>
    );
};

/* ─── Student Detail Modal ────────────────────────────────────────────────── */
const StudentModal = ({ student, onClose }) => {
    if (!student) return null;
    const attColor = student.attendance.percentage >= 75 ? 'text-emerald-600' : student.attendance.percentage >= 60 ? 'text-amber-600' : 'text-rose-600';
    const marksColor = student.marks.percentage >= 75 ? 'text-indigo-600' : student.marks.percentage >= 40 ? 'text-slate-600' : 'text-rose-600';
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                <div className="p-8 bg-gradient-to-br from-indigo-600 to-purple-700 text-white relative overflow-hidden">
                    <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all">
                        <X className="w-5 h-5" />
                    </button>
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl font-black mb-4">
                        {student.name.charAt(0)}
                    </div>
                    <h2 className="text-2xl font-black">{student.name}</h2>
                    <p className="text-indigo-200 text-sm mt-1 flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5" /> {student.email}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                        {student.studentId && <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold">{student.studentId}</span>}
                        <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold">{student.course?.name || 'N/A'}</span>
                        <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold">Year {student.year}</span>
                        <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold">{student.semester}</span>
                    </div>
                    <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-2xl" />
                </div>
                <div className="p-8 grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Attendance</p>
                        <div className={`text-4xl font-black ${attColor}`}>{pct(student.attendance.percentage)}</div>
                        <p className="text-sm text-slate-500 font-medium">{student.attendance.present} / {student.attendance.total} sessions</p>
                        <AttBar value={student.attendance.percentage} />
                    </div>
                    <div className="space-y-2">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Internal Marks</p>
                        <div className={`text-4xl font-black ${marksColor}`}>{pct(student.marks.percentage)}</div>
                        <p className="text-sm text-slate-500 font-medium">{student.marks.obtained} / {student.marks.max} marks</p>
                        <AttBar value={student.marks.percentage} />
                    </div>
                    <div className="col-span-2 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                        <p className="text-sm font-bold text-slate-700">Overall Status</p>
                        <StatusBadge att={student.attendance.percentage} marks={student.marks.percentage} />
                    </div>
                </div>
            </div>
        </div>
    );
};

/* ─── Main Component ──────────────────────────────────────────────────────── */
const AcademicMonitoring = () => {
    const { token, user } = useAuth();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [coursesLoading, setCoursesLoading] = useState(true);
    const [data, setData] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [filters, setFilters] = useState({ courseId: '', year: '', semester: '' });

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const deptId = user?.department?._id || user?.department;
                const res = await ApiService.getCourses(token, { department: deptId });
                setCourses(res.data || []);
            } catch (e) { console.error(e); }
            finally { setCoursesLoading(false); }
        };
        fetchCourses();
    }, []);

    useEffect(() => {
        fetchProgress();
    }, [filters]);

    const fetchProgress = async () => {
        setLoading(true);
        try {
            const res = await ApiService.getHODAcademicProgress(token, filters);
            setData(res.data || []);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const filtered = useMemo(() => {
        return data.filter(s => {
            const q = search.toLowerCase();
            const matchSearch = !search ||
                s.name.toLowerCase().includes(q) ||
                s.email.toLowerCase().includes(q) ||
                (s.studentId || '').toLowerCase().includes(q);

            const att = s.attendance.percentage;
            const marks = s.marks.percentage;
            const matchStatus =
                statusFilter === 'All' ? true :
                statusFilter === 'At Risk' ? (att < 75 || marks < 40) :
                statusFilter === 'On Track' ? (att >= 75 && marks >= 40) :
                statusFilter === 'Critical' ? att < 60 : true;

            return matchSearch && matchStatus;
        });
    }, [data, search, statusFilter]);

    const summary = useMemo(() => {
        if (data.length === 0) return null;
        const avgAtt = data.reduce((a, s) => a + s.attendance.percentage, 0) / data.length;
        const avgMarks = data.reduce((a, s) => a + s.marks.percentage, 0) / data.length;
        const onTrack = data.filter(s => s.attendance.percentage >= 75 && s.marks.percentage >= 40).length;
        const critical = data.filter(s => s.attendance.percentage < 75).length;
        return { avgAtt: avgAtt.toFixed(1), avgMarks: avgMarks.toFixed(1), onTrack, critical, total: data.length };
    }, [data]);

    const handleExport = () => {
        const rows = [
            ['Student ID', 'Name', 'Email', 'Course', 'Year', 'Semester', 'Attendance %', 'Present', 'Total Sessions', 'Marks %', 'Marks Obtained', 'Max Marks'],
            ...data.map(s => [
                s.studentId || '', s.name, s.email, s.course?.name || '',
                s.year, s.semester, s.attendance.percentage, s.attendance.present,
                s.attendance.total, s.marks.percentage, s.marks.obtained, s.marks.max
            ])
        ];
        const csv = rows.map(r => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `Academic_Report_${new Date().toLocaleDateString('en-IN').replace(/\//g, '-')}.csv`;
        a.click(); URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200">
                            <BarChart3 className="w-6 h-6" />
                        </div>
                        Academic Monitoring
                    </h1>
                    <p className="text-slate-500 mt-1.5 font-medium">Track student performance, attendance and academic health across your department</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={fetchProgress}
                        className="flex items-center gap-2 border border-slate-200 hover:border-indigo-300 bg-white hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 px-4 py-2.5 rounded-xl transition-all text-sm font-bold"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
                    </button>
                    <button
                        onClick={handleExport}
                        disabled={data.length === 0}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-100 disabled:opacity-40 disabled:cursor-not-allowed font-bold text-sm"
                    >
                        <Download className="w-4 h-4" /> Export CSV
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-5">
                    <Filter className="w-3.5 h-3.5" /> Filter Students
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* Course */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Course</label>
                        <div className="relative">
                            <select
                                value={filters.courseId}
                                onChange={e => setFilters({ ...filters, courseId: e.target.value })}
                                className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none text-slate-700 cursor-pointer font-medium"
                            >
                                <option value="">All Courses</option>
                                {coursesLoading ? <option>Loading...</option> : courses.map(c => (
                                    <option key={c._id} value={c._id}>{c.name}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>
                    </div>
                    {/* Year */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Academic Year</label>
                        <div className="relative">
                            <select
                                value={filters.year}
                                onChange={e => setFilters({ ...filters, year: e.target.value })}
                                className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none text-slate-700 cursor-pointer font-medium"
                            >
                                <option value="">All Years</option>
                                {[1,2,3,4].map(y => <option key={y} value={y}>{y === 1 ? '1st' : y === 2 ? '2nd' : y === 3 ? '3rd' : '4th'} Year</option>)}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>
                    </div>
                    {/* Semester */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider ml-1">Semester</label>
                        <div className="relative">
                            <select
                                value={filters.semester}
                                onChange={e => setFilters({ ...filters, semester: e.target.value })}
                                className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none text-slate-700 cursor-pointer font-medium"
                            >
                                <option value="">All Semesters</option>
                                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            {summary && !loading && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Students</p>
                        <div className="text-3xl font-black text-slate-900 mt-1">{summary.total}</div>
                        <p className="text-xs text-slate-500 mt-1">In current filter</p>
                    </div>
                    <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5">
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Avg Attendance</p>
                        <div className="text-3xl font-black text-indigo-800 mt-1">{pct(summary.avgAtt)}</div>
                        <AttBar value={parseFloat(summary.avgAtt)} />
                    </div>
                    <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5">
                        <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">On Track</p>
                        <div className="text-3xl font-black text-emerald-800 mt-1">{summary.onTrack}</div>
                        <p className="text-xs text-emerald-600 mt-1 font-medium">{Math.round(summary.onTrack / summary.total * 100)}% of cohort</p>
                    </div>
                    <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5">
                        <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest">Low Attendance</p>
                        <div className="text-3xl font-black text-rose-800 mt-1">{summary.critical}</div>
                        <p className="text-xs text-rose-500 mt-1 font-medium">Need immediate attention</p>
                    </div>
                </div>
            )}

            {/* Search + Status Filter */}
            {data.length > 0 && (
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name, email or student ID..."
                            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 font-medium text-sm"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="flex bg-white border border-slate-200 rounded-xl p-1 gap-1">
                        {['All', 'On Track', 'At Risk', 'Critical'].map(f => (
                            <button
                                key={f}
                                onClick={() => setStatusFilter(f)}
                                className={`px-4 py-2 rounded-lg text-xs font-black transition-all ${statusFilter === f
                                    ? f === 'All' ? 'bg-slate-900 text-white'
                                    : f === 'On Track' ? 'bg-emerald-500 text-white'
                                    : f === 'At Risk' ? 'bg-amber-500 text-white'
                                    : 'bg-rose-500 text-white'
                                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                            >{f}</button>
                        ))}
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-4">
                        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                        <p className="text-slate-500 font-bold">Gathering academic records...</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-4 bg-slate-50/50">
                        <div className="p-4 bg-slate-100 rounded-full"><GraduationCap className="w-10 h-10 text-slate-300" /></div>
                        <div className="text-center">
                            <p className="text-lg font-black text-slate-700">{data.length === 0 ? 'Select filters to load students' : 'No students match your search'}</p>
                            <p className="text-slate-400 text-sm mt-1">{data.length === 0 ? 'Choose a course, year or semester above' : 'Try adjusting filters or search term'}</p>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200">
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Student</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Programme</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Attendance</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Marks</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                    <th className="px-6 py-4" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filtered.map(student => {
                                    const attColor = student.attendance.percentage >= 75 ? 'text-emerald-600' : student.attendance.percentage >= 60 ? 'text-amber-600' : 'text-rose-600';
                                    const marksColor = student.marks.percentage >= 75 ? 'text-indigo-600' : student.marks.percentage >= 40 ? 'text-slate-600' : 'text-rose-600';
                                    return (
                                        <tr key={student._id} className="hover:bg-indigo-50/30 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 font-black text-sm group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors shrink-0">
                                                        {student.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{student.name}</div>
                                                        <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                                                            <Mail className="w-3 h-3" /> {student.email}
                                                        </div>
                                                        {student.studentId && <div className="text-[10px] text-slate-300 font-bold mt-0.5">{student.studentId}</div>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="inline-block bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg">
                                                    <div className="text-xs font-bold text-slate-700">{student.course?.name || 'N/A'}</div>
                                                    <div className="text-[10px] text-slate-400 mt-0.5">Yr {student.year} • {student.semester}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className={`text-lg font-black ${attColor}`}>{pct(student.attendance.percentage)}</div>
                                                <div className="text-[10px] text-slate-400 uppercase font-black tracking-tighter">{student.attendance.present}/{student.attendance.total} sessions</div>
                                                <AttBar value={student.attendance.percentage} size="sm" />
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className={`text-lg font-black ${marksColor}`}>{pct(student.marks.percentage)}</div>
                                                <div className="text-xs text-slate-400">{student.marks.obtained}/{student.marks.max} pts</div>
                                                {student.marks.subjectCount > 0 && (
                                                    <div className="text-[10px] text-indigo-400 font-bold mt-0.5">{student.marks.subjectCount} subjects</div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge att={student.attendance.percentage} marks={student.marks.percentage} />
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => setSelectedStudent(student)}
                                                    className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-400 font-bold flex justify-between">
                            <span>Showing {filtered.length} of {data.length} students</span>
                            {filtered.length !== data.length && (
                                <button onClick={() => { setSearch(''); setStatusFilter('All'); }} className="text-indigo-500 hover:text-indigo-700">Clear filters</button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Student Detail Modal */}
            <StudentModal student={selectedStudent} onClose={() => setSelectedStudent(null)} />
        </div>
    );
};

export default AcademicMonitoring;
