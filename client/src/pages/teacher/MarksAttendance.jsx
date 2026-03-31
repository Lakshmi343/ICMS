import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
    Users, Filter, CheckCircle, XCircle, Clock, Save,
    AlertCircle, X, Calendar, BookOpen, Award, Search,
    RefreshCw, ChevronDown, ClipboardList, BarChart2,
    Pencil, History
} from 'lucide-react';

/* ─── Toast ─────────────────────────────────────────────── */
const Toast = ({ msg, type, onClose }) => (
    <div className={`fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3.5
        rounded-xl shadow-2xl text-white text-sm font-medium animate-fade-in
        ${type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
        {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
        {msg}
        <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={16} /></button>
    </div>
);

/* ─── Stat Pill ──────────────────────────────────────────── */
const StatPill = ({ color, label, count, total }) => {
    const cfg = {
        emerald: 'bg-emerald-50 border-emerald-200 text-emerald-700 [--dot:theme(colors.emerald.500)]',
        red:     'bg-red-50 border-red-200 text-red-700',
        amber:   'bg-amber-50 border-amber-200 text-amber-700',
        blue:    'bg-blue-50 border-blue-200 text-blue-700',
    };
    const dots = { emerald: 'bg-emerald-500', red: 'bg-red-500', amber: 'bg-amber-400', blue: 'bg-blue-500' };
    return (
        <div className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border ${cfg[color]}`}>
            <span className={`w-2.5 h-2.5 rounded-full ${dots[color]}`} />
            <span className="text-sm font-bold">{count}</span>
            <span className="text-sm font-medium">{label}</span>
            {total > 0 && <span className="text-xs opacity-60 font-medium">({Math.round((count / total) * 100)}%)</span>}
        </div>
    );
};

/* ─── Grade badge ────────────────────────────────────────── */
const calcGrade = (marks, max) => {
    if (marks === '' || marks === null || isNaN(marks)) return '';
    const pct = (parseFloat(marks) / max) * 100;
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B+';
    if (pct >= 60) return 'B';
    if (pct >= 50) return 'C+';
    if (pct >= 40) return 'C';
    if (pct >= 35) return 'D';
    return 'F';
};

const GradeBadge = ({ grade }) => {
    const colors = {
        'A+': 'bg-emerald-100 text-emerald-700', 'A': 'bg-emerald-100 text-emerald-700',
        'B+': 'bg-blue-100 text-blue-700', 'B': 'bg-blue-100 text-blue-700',
        'C+': 'bg-amber-100 text-amber-700', 'C': 'bg-amber-100 text-amber-700',
        'D':  'bg-orange-100 text-orange-700', 'F': 'bg-red-100 text-red-700',
    };
    if (!grade) return <span className="text-xs text-gray-300">—</span>;
    return <span className={`inline-block px-2 py-0.5 rounded-lg text-xs font-black ${colors[grade] || 'bg-gray-100 text-gray-600'}`}>{grade}</span>;
};

/* ─── Filter Panel ───────────────────────────────────────── */
const FilterPanel = ({ config, onChange, departments, courses, onLoadStudents, loading, user }) => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center">
                <Filter size={16} className="text-indigo-600" />
            </div>
            <h3 className="font-bold text-gray-800">Class Filters</h3>
            <span className="ml-auto text-xs text-gray-400 font-medium">Configure the class before loading students</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {/* Department */}
            <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Department</label>
                <select value={config.department}
                    onChange={e => onChange({ ...config, department: e.target.value, course: '' })}
                    disabled={(user?.role === 'Teacher' || user?.role === 'HOD') && !!user?.department}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none
                        focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 bg-white transition-all disabled:bg-gray-50 disabled:text-gray-500">
                    <option value="">All Departments</option>
                    {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
            </div>

            {/* Course */}
            <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Course</label>
                <select value={config.course}
                    onChange={e => onChange({ ...config, course: e.target.value })}
                    disabled={!config.department || ((user?.role === 'Teacher' || user?.role === 'HOD') && !!user?.course)}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none
                        focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 bg-white disabled:bg-gray-50
                        disabled:text-gray-500 transition-all">
                    <option value="">All Courses</option>
                    {courses.map(c => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
                </select>
            </div>

            {/* Year */}
            <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Year</label>
                <select value={config.year}
                    onChange={e => onChange({ ...config, year: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none
                        focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 bg-white transition-all">
                    <option value="">All Years</option>
                    {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
            </div>

            {/* Semester */}
            <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Semester</label>
                <select value={config.semester}
                    onChange={e => onChange({ ...config, semester: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none
                        focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 bg-white transition-all">
                    <option value="">All Semesters</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
            </div>

            {/* Subject */}
            <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Subject</label>
                <input type="text" value={config.subject} placeholder="e.g., DBMS"
                    onChange={e => onChange({ ...config, subject: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none
                        focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
            </div>

            {/* Date */}
            <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</label>
                <input type="date" value={config.date}
                    onChange={e => onChange({ ...config, date: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none
                        focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
            </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
            <button onClick={onLoadStudents} disabled={loading}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600
                    text-white text-sm font-bold rounded-xl hover:shadow-lg hover:shadow-indigo-200
                    disabled:opacity-50 transition-all active:scale-95">
                <Users size={16} />
                {loading ? 'Loading...' : 'Load Students'}
            </button>
            {config.department && config.course && (
                <span className="text-sm text-gray-400">
                    Showing students for
                    <span className="font-semibold text-gray-700 ml-1">
                        {departments.find(d => d._id === config.department)?.name}
                    </span>
                    {config.year && <span className="text-gray-500"> • Year {config.year}</span>}
                    {config.semester && <span className="text-gray-500"> • Sem {config.semester}</span>}
                </span>
            )}
        </div>
    </div>
);

/* ════════════════════════════════════════════════════
   ATTENDANCE TAB
════════════════════════════════════════════════════ */
function AttendanceTab({ students, config, token, showToast }) {
    const [attendanceMap, setAttendanceMap] = useState({});
    const [saving, setSaving] = useState(false);
    const [searchQ, setSearchQ] = useState('');
    const [history, setHistory] = useState([]);
    const [historyView, setHistoryView] = useState(false);
    const [loadingHistory, setLoadingHistory] = useState(false);

    // Re-init map when students change
    useEffect(() => {
        const m = {};
        students.forEach(s => { m[s._id] = 'Present'; });
        setAttendanceMap(m);
    }, [students]);

    const markAll = (status) => {
        const m = {};
        students.forEach(s => { m[s._id] = status; });
        setAttendanceMap(m);
    };

    const toggle = (id, status) => setAttendanceMap(p => ({ ...p, [id]: status }));

    const presentCount = students.filter(s => attendanceMap[s._id] === 'Present').length;
    const absentCount  = students.filter(s => attendanceMap[s._id] === 'Absent').length;
    const lateCount    = students.filter(s => attendanceMap[s._id] === 'Late').length;
    const excusedCount = students.filter(s => attendanceMap[s._id] === 'Excused').length;

    const filtered = students.filter(s =>
        s.name.toLowerCase().includes(searchQ.toLowerCase()) ||
        s.email?.toLowerCase().includes(searchQ.toLowerCase())
    );

    const handleSave = async () => {
        if (!config.subject?.trim()) { showToast('Please enter the subject name', 'error'); return; }
        if (students.length === 0) { showToast('No students loaded', 'error'); return; }
        try {
            setSaving(true);
            const records = students.map(s => ({ student: s._id, status: attendanceMap[s._id] || 'Absent' }));
            await ApiService.markAttendance(token, { ...config, records });
            showToast('Attendance saved successfully! ✅');
        } catch (e) { showToast(e.message, 'error'); }
        finally { setSaving(false); }
    };

    const loadHistory = async () => {
        try {
            setLoadingHistory(true);
            setHistoryView(true);
            const res = await ApiService.getAttendanceRecords(token, {
                department: config.department,
                course: config.course,
                year: config.year,
                semester: config.semester
            });
            setHistory(res.data || []);
        } catch (e) { showToast(e.message, 'error'); }
        finally { setLoadingHistory(false); }
    };

    return (
        <div className="space-y-5">
            {students.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-200 text-gray-400">
                    <ClipboardList size={48} className="mb-3 opacity-20" />
                    <p className="font-semibold">No students loaded</p>
                    <p className="text-sm mt-1">Configure the class filters above and click "Load Students"</p>
                </div>
            ) : (
                <>
                    {/* Summary + bulk actions */}
                    <div className="flex flex-wrap items-center gap-3">
                        <StatPill color="emerald" label="Present" count={presentCount} total={students.length} />
                        <StatPill color="red"     label="Absent"  count={absentCount}  total={students.length} />
                        <StatPill color="amber"   label="Late"    count={lateCount}    total={students.length} />
                        <StatPill color="blue"    label="Excused" count={excusedCount} total={students.length} />

                        <div className="ml-auto flex flex-wrap gap-2">
                            <button onClick={() => markAll('Present')} className="px-3 py-1.5 text-xs bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 font-semibold transition-colors">✓ All Present</button>
                            <button onClick={() => markAll('Absent')}  className="px-3 py-1.5 text-xs bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-semibold transition-colors">✗ All Absent</button>
                            <button onClick={loadHistory} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 font-semibold transition-colors">
                                <History size={12} /> View History
                            </button>
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div className="bg-white rounded-xl border border-gray-100 p-4">
                        <div className="flex justify-between text-xs font-semibold text-gray-500 mb-2">
                            <span>Attendance Rate</span>
                            <span className="text-emerald-600 font-bold">
                                {students.length > 0 ? Math.round((presentCount / students.length) * 100) : 0}%
                            </span>
                        </div>
                        <div className="h-3 bg-gray-100 rounded-full overflow-hidden flex gap-0.5">
                            <div className="h-full bg-emerald-500 rounded-l-full transition-all duration-500"
                                style={{ width: `${students.length > 0 ? (presentCount / students.length) * 100 : 0}%` }} />
                            <div className="h-full bg-amber-400 transition-all duration-500"
                                style={{ width: `${students.length > 0 ? (lateCount / students.length) * 100 : 0}%` }} />
                            <div className="h-full bg-blue-400 transition-all duration-500"
                                style={{ width: `${students.length > 0 ? (excusedCount / students.length) * 100 : 0}%` }} />
                        </div>
                        <div className="flex gap-4 mt-2 text-xs text-gray-400">
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Present</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> Late</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-400 inline-block" /> Excused</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400 inline-block" /> Absent</span>
                        </div>
                    </div>

                    {/* Student table */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
                            <h3 className="font-bold text-gray-800 text-base">
                                Students <span className="text-gray-400 font-normal ml-1">({students.length})</span>
                            </h3>
                            <div className="relative">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input value={searchQ} onChange={e => setSearchQ(e.target.value)}
                                    placeholder="Search student..."
                                    className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none
                                        focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 w-52" />
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">#</th>
                                        <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Student</th>
                                        <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Course / Year</th>
                                        <th className="px-6 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Attendance Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {filtered.map((student, idx) => {
                                        const status = attendanceMap[student._id] || 'Absent';
                                        const avatarColors = ['bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 'bg-blue-500', 'bg-teal-500', 'bg-emerald-500'];
                                        const avatarBg = avatarColors[idx % avatarColors.length];
                                        return (
                                            <tr key={student._id} className={`hover:bg-gray-50/60 transition-colors
                                                ${status === 'Present' ? '' : status === 'Absent' ? 'bg-red-50/20' : status === 'Late' ? 'bg-amber-50/20' : ''}`}>
                                                <td className="px-6 py-4 text-xs text-gray-400 font-medium">{idx + 1}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-9 h-9 rounded-full ${avatarBg} flex items-center justify-center
                                                            text-white text-sm font-bold shrink-0`}>
                                                            {student.name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-gray-900">{student.name}</p>
                                                            <p className="text-xs text-gray-400">{student.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <p className="text-xs text-gray-500">
                                                        {student.course?.name || student.course?.code || '—'}
                                                    </p>
                                                    <p className="text-xs text-gray-400 mt-0.5">
                                                        Year {student.year} {student.semester ? `• Sem ${student.semester}` : ''}
                                                    </p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        {['Present', 'Absent', 'Late', 'Excused'].map(s => (
                                                            <button key={s} onClick={() => toggle(student._id, s)}
                                                                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all hover:scale-105 active:scale-95
                                                                    ${status === s
                                                                        ? s === 'Present' ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                                                                            : s === 'Absent' ? 'bg-red-500 text-white shadow-md shadow-red-200'
                                                                                : s === 'Late' ? 'bg-amber-500 text-white shadow-md shadow-amber-200'
                                                                                    : 'bg-blue-500 text-white shadow-md shadow-blue-200'
                                                                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                                                                {s}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between flex-wrap gap-3">
                            <span className="text-sm text-gray-500">
                                {presentCount} of {students.length} students marked present
                            </span>
                            <button onClick={handleSave} disabled={saving}
                                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600
                                    text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:shadow-xl
                                    disabled:opacity-50 transition-all active:scale-95">
                                <Save size={18} />
                                {saving ? 'Saving...' : 'Save Attendance'}
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* History Modal */}
            {historyView && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                <History size={18} className="text-indigo-600" /> Attendance History
                            </h3>
                            <button onClick={() => setHistoryView(false)}
                                className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="p-6">
                            {loadingHistory ? (
                                <div className="py-12 text-center text-gray-400">Loading...</div>
                            ) : history.length === 0 ? (
                                <div className="py-12 text-center text-gray-400">No attendance records yet</div>
                            ) : (
                                <div className="space-y-3">
                                    {history.map(rec => {
                                        const total = rec.records?.length || 0;
                                        const present = rec.records?.filter(r => r.status === 'Present').length || 0;
                                        const pct = total > 0 ? Math.round((present / total) * 100) : 0;
                                        return (
                                            <div key={rec._id} className="border border-gray-100 rounded-xl p-4 hover:bg-gray-50 transition-colors">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div>
                                                        <p className="font-bold text-gray-900">{rec.subject}</p>
                                                        <p className="text-xs text-gray-400 mt-0.5">
                                                            {new Date(rec.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                                            &nbsp;•&nbsp; {rec.course?.name} &nbsp;•&nbsp; Year {rec.year}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className={`text-2xl font-black ${pct >= 75 ? 'text-emerald-600' : pct >= 50 ? 'text-amber-600' : 'text-red-600'}`}>{pct}%</p>
                                                        <p className="text-xs text-gray-400">{present}/{total} present</p>
                                                    </div>
                                                </div>
                                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                                    <div className={`h-full rounded-full transition-all ${pct >= 75 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-400' : 'bg-red-500'}`}
                                                        style={{ width: `${pct}%` }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ════════════════════════════════════════════════════
   MARKS TAB
════════════════════════════════════════════════════ */
function MarksTab({ students, token, showToast }) {
    const [exams, setExams] = useState([]);
    const [selectedExam, setSelectedExam] = useState('');
    const [examDetail, setExamDetail] = useState(null);
    const [marksMap, setMarksMap] = useState({}); // { id: { marks, remarks } }
    const [searchQ, setSearchQ] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Load exams
    useEffect(() => {
        ApiService.get('/exams', token).then(r => setExams(r.data || [])).catch(() => {});
    }, [token]);

    const loadExamDetail = async (examId) => {
        if (!examId) { setExamDetail(null); setMarksMap({}); return; }
        try {
            setLoading(true);
            const res = await ApiService.get(`/exams/${examId}`, token);
            const exam = res.data;
            setExamDetail(exam);

            // Pre-fill existing marks
            const init = {};
            students.forEach(s => {
                const existing = exam.results?.find(r => r.student?._id === s._id || r.student === s._id);
                init[s._id] = {
                    marks: existing?.marksObtained != null ? existing.marksObtained.toString() : '',
                    remarks: existing?.remarks || ''
                };
            });
            setMarksMap(init);
        } catch (e) { showToast(e.message, 'error'); }
        finally { setLoading(false); }
    };

    const handleSave = async () => {
        if (!examDetail) { showToast('Please select an exam first', 'error'); return; }
        if (students.length === 0) { showToast('No students loaded', 'error'); return; }
        try {
            setSaving(true);
            const results = students
                .filter(s => marksMap[s._id]?.marks !== '' && marksMap[s._id]?.marks != null)
                .map(s => ({
                    student: s._id,
                    marksObtained: parseFloat(marksMap[s._id].marks),
                    remarks: marksMap[s._id]?.remarks || '',
                    status: 'Present'
                }));
            if (results.length === 0) { showToast('Enter at least one student\'s marks', 'error'); return; }
            await ApiService.enterInternalMarks(token, { examId: examDetail._id, results });
            showToast('Marks saved successfully! ✅');
        } catch (e) { showToast(e.message, 'error'); }
        finally { setSaving(false); }
    };

    const filtered = students.filter(s =>
        s.name.toLowerCase().includes(searchQ.toLowerCase()) ||
        s.email?.toLowerCase().includes(searchQ.toLowerCase())
    );

    const filledCount = students.filter(s => marksMap[s._id]?.marks !== '' && marksMap[s._id]?.marks != null).length;
    const maxMarks = examDetail?.maxMarks || 100;
    const avgScore = filledCount > 0
        ? students.filter(s => marksMap[s._id]?.marks !== '').reduce((sum, s) => sum + parseFloat(marksMap[s._id]?.marks || 0), 0) / filledCount
        : 0;

    return (
        <div className="space-y-5">
            {/* Exam selector */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex-1 min-w-[200px]">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Select Exam</label>
                        <select value={selectedExam}
                            onChange={e => { setSelectedExam(e.target.value); loadExamDetail(e.target.value); }}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none
                                focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 bg-white">
                            <option value="">— Select an exam —</option>
                            {exams.map(e => (
                                <option key={e._id} value={e._id}>
                                    {e.title} {e.examType ? `(${e.examType})` : ''} — Max: {e.maxMarks}
                                </option>
                            ))}
                        </select>
                    </div>
                    {examDetail && (
                        <div className="flex gap-3 flex-wrap">
                            <div className="bg-indigo-50 rounded-xl px-4 py-2.5 text-center">
                                <p className="text-xs text-indigo-500 font-medium">Max Marks</p>
                                <p className="text-xl font-black text-indigo-700">{examDetail.maxMarks}</p>
                            </div>
                            <div className="bg-emerald-50 rounded-xl px-4 py-2.5 text-center">
                                <p className="text-xs text-emerald-500 font-medium">Avg Score</p>
                                <p className="text-xl font-black text-emerald-700">{avgScore.toFixed(1)}</p>
                            </div>
                            <div className="bg-purple-50 rounded-xl px-4 py-2.5 text-center">
                                <p className="text-xs text-purple-500 font-medium">Filled</p>
                                <p className="text-xl font-black text-purple-700">{filledCount}/{students.length}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {students.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-200 text-gray-400">
                    <Award size={48} className="mb-3 opacity-20" />
                    <p className="font-semibold">No students loaded</p>
                    <p className="text-sm mt-1">Load students using the filters above, then select an exam</p>
                </div>
            ) : !examDetail ? (
                <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-dashed border-gray-200 text-gray-400">
                    <BookOpen size={40} className="mb-3 opacity-20" />
                    <p className="font-semibold">Select an exam to enter marks</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
                        <div>
                            <h3 className="font-bold text-gray-900">{examDetail.title}</h3>
                            <p className="text-xs text-gray-400 mt-0.5">{examDetail.examType} • Max {examDetail.maxMarks} marks • Passing {examDetail.passingMarks}</p>
                        </div>
                        <div className="relative">
                            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input value={searchQ} onChange={e => setSearchQ(e.target.value)}
                                placeholder="Search student..."
                                className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none
                                    focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 w-48" />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">#</th>
                                    <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Student</th>
                                    <th className="px-6 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Marks <span className="normal-case font-normal">(out of {maxMarks})</span></th>
                                    <th className="px-6 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">%</th>
                                    <th className="px-6 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Grade</th>
                                    <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Remarks</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filtered.map((student, idx) => {
                                    const m = marksMap[student._id] || { marks: '', remarks: '' };
                                    const marksVal = m.marks !== '' ? parseFloat(m.marks) : null;
                                    const pct = marksVal != null ? Math.round((marksVal / maxMarks) * 100) : null;
                                    const grade = marksVal != null ? calcGrade(marksVal, maxMarks) : '';
                                    const passed = marksVal != null && marksVal >= examDetail.passingMarks;
                                    const avatarColors = ['bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 'bg-blue-500', 'bg-teal-500'];

                                    return (
                                        <tr key={student._id} className={`hover:bg-gray-50/60 transition-colors
                                            ${marksVal != null && !passed ? 'bg-red-50/20' : ''}`}>
                                            <td className="px-6 py-4 text-xs text-gray-400 font-medium">{idx + 1}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-9 h-9 rounded-full ${avatarColors[idx % avatarColors.length]} flex items-center justify-center
                                                        text-white text-sm font-bold shrink-0`}>
                                                        {student.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{student.name}</p>
                                                        <p className="text-xs text-gray-400">{student.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <input
                                                    type="number" min="0" max={maxMarks}
                                                    value={m.marks}
                                                    onChange={e => {
                                                        const v = e.target.value;
                                                        if (v === '' || (parseFloat(v) >= 0 && parseFloat(v) <= maxMarks)) {
                                                            setMarksMap(p => ({ ...p, [student._id]: { ...p[student._id], marks: v } }));
                                                        }
                                                    }}
                                                    placeholder="—"
                                                    className={`w-24 text-center px-3 py-2 border rounded-xl text-sm font-bold focus:outline-none
                                                        focus:ring-2 transition-all
                                                        ${marksVal != null && !passed
                                                            ? 'border-red-300 focus:border-red-400 focus:ring-red-100 text-red-700'
                                                            : marksVal != null
                                                                ? 'border-emerald-300 focus:border-emerald-400 focus:ring-emerald-100 text-emerald-700'
                                                                : 'border-gray-200 focus:border-indigo-400 focus:ring-indigo-100'}`} />
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {pct != null ? (
                                                    <div>
                                                        <span className={`font-bold ${pct >= 75 ? 'text-emerald-600' : pct >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                                                            {pct}%
                                                        </span>
                                                        <div className="mt-1 h-1.5 w-16 mx-auto bg-gray-100 rounded-full overflow-hidden">
                                                            <div className={`h-full rounded-full ${pct >= 75 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-400' : 'bg-red-500'}`}
                                                                style={{ width: `${pct}%` }} />
                                                        </div>
                                                    </div>
                                                ) : <span className="text-gray-300">—</span>}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <GradeBadge grade={grade} />
                                            </td>
                                            <td className="px-6 py-4">
                                                <input
                                                    type="text" value={m.remarks} placeholder="Optional..."
                                                    onChange={e => setMarksMap(p => ({ ...p, [student._id]: { ...p[student._id], remarks: e.target.value } }))}
                                                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none
                                                        focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between flex-wrap gap-3">
                        <span className="text-sm text-gray-500">
                            {filledCount} of {students.length} marks entered
                            {filledCount > 0 && <span className="ml-2 text-gray-400">• Class avg: <strong className="text-gray-700">{avgScore.toFixed(1)}</strong></span>}
                        </span>
                        <button onClick={handleSave} disabled={saving}
                            className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600
                                text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:shadow-xl
                                disabled:opacity-50 transition-all active:scale-95">
                            <Save size={18} />
                            {saving ? 'Saving...' : 'Save Marks'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ════════════════════════════════════════════════════
   MAIN PAGE
════════════════════════════════════════════════════ */
export default function MarksAttendance() {
    const { token, user } = useAuth();
    const [tab, setTab] = useState('attendance'); // attendance | marks
    const [departments, setDepartments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);

    // Pre-fill teacher's own department
    const [config, setConfig] = useState({
        department: user?.department?._id || user?.department || '',
        course: user?.course?._id || user?.course || '',
        year: '',
        semester: '',
        subject: '',
        date: new Date().toISOString().split('T')[0]
    });

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    // Load departments on mount
    useEffect(() => {
        ApiService.getDepartments(token)
            .then(r => setDepartments(r.data || []))
            .catch(() => {});
    }, [token]);

    // Load courses when department changes
    useEffect(() => {
        if (config.department) {
            ApiService.getCourses(token, { department: config.department })
                .then(r => setCourses(r.data || []))
                .catch(() => {});
        } else {
            setCourses([]);
        }
    }, [config.department, token]);

    const loadStudents = useCallback(async () => {
        try {
            setLoading(true);
            const params = {};
            if (config.department) params.department = config.department;
            if (config.course)     params.course     = config.course;
            if (config.year)       params.year       = config.year;
            if (config.semester)   params.semester   = config.semester;

            const res = await ApiService.getClassStudents(token, params);
            const studs = res.data || [];
            setStudents(studs);
            if (studs.length === 0) showToast('No students found for the selected filters', 'error');
            else showToast(`${studs.length} student${studs.length > 1 ? 's' : ''} loaded ✅`);
        } catch (e) {
            showToast(e.message, 'error');
        } finally {
            setLoading(false);
        }
    }, [config, token]);

    const TABS = [
        { key: 'attendance', label: '📋 Attendance', icon: ClipboardList },
        { key: 'marks',      label: '🏅 Internal Marks', icon: Award },
    ];

    return (
        <div className="space-y-6">
            {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

            {/* ── Page Header ── */}
            <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2.5">
                        <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl flex items-center justify-center shadow-lg">
                            <ClipboardList className="w-5 h-5 text-white" />
                        </div>
                        Marks &amp; Attendance
                    </h1>
                    <p className="text-gray-400 text-sm mt-1">
                        Filter students by department, course, year &amp; semester — then mark attendance or enter marks
                    </p>
                </div>
                {students.length > 0 && (
                    <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
                        <Users size={16} className="text-emerald-600" />
                        <span className="text-sm font-bold text-emerald-700">{students.length} students loaded</span>
                    </div>
                )}
            </div>

            {/* ── Filter Panel ── */}
            <FilterPanel
                config={config}
                onChange={setConfig}
                departments={departments}
                courses={courses}
                onLoadStudents={loadStudents}
                loading={loading}
                user={user}
            />

            {/* ── Tab Bar ── */}
            <div className="flex gap-1 bg-gray-100/80 p-1 rounded-2xl w-fit shadow-inner">
                {TABS.map(t => (
                    <button key={t.key} onClick={() => setTab(t.key)}
                        className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
                            ${tab === t.key
                                ? 'bg-white text-indigo-700 shadow-md scale-[1.02]'
                                : 'text-gray-500 hover:text-gray-800'}`}>
                        {t.label}
                    </button>
                ))}
            </div>

            {/* ── Tab Content ── */}
            {tab === 'attendance' && (
                <AttendanceTab
                    students={students}
                    config={config}
                    token={token}
                    showToast={showToast}
                />
            )}
            {tab === 'marks' && (
                <MarksTab
                    students={students}
                    token={token}
                    showToast={showToast}
                />
            )}
        </div>
    );
}
