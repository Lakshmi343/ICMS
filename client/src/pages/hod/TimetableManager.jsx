import React, { useState, useEffect } from 'react';
import {
    Calendar, Clock, MapPin, User, Plus, Save,
    Trash2, AlertCircle, CheckCircle, Search,
    Filter, MoreVertical, LayoutGrid, List,
    ChevronDown, GraduationCap, Layers, ArrowRight,
    Lock, Unlock, BookOpen, X, Info
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const HODTimetableManager = () => {
    const { token, user } = useAuth();
    const [timetable, setTimetable] = useState(null);
    const [departments, setDepartments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [teacherSubjects, setTeacherSubjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [isLocked, setIsLocked] = useState(false);
    const [toast, setToast] = useState(null);

    // Criteria selection
    const [selection, setSelection] = useState({
        department: user?.department?._id || user?.department || '',
        teacher: '',
        year: '',
        semester: ''
    });

    // Add Period form state
    const [periodForm, setPeriodForm] = useState({
        day: '',
        period: '',
        subject: '',
        room: ''
    });

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const periods = [1, 2, 3, 4, 5, 6];

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    };

    useEffect(() => {
        fetchInitialData();
    }, [token]);

    useEffect(() => {
        if (selection.department) {
            fetchTeachers(selection.department);
        }
    }, [selection.department]);

    useEffect(() => {
        if (selection.teacher) {
            fetchTeacherSubjects(selection.teacher);
            // Reset period form subject when teacher changes
            setPeriodForm(prev => ({ ...prev, subject: '', room: '' }));
        } else {
            setTeacherSubjects([]);
        }
    }, [selection.teacher]);

    const fetchInitialData = async () => {
        try {
            const deptRes = await ApiService.get('/academic/departments', token);
            setDepartments(deptRes.data || []);
        } catch (error) {
            console.error('Initial fetch failed:', error);
        }
    };

    const fetchTeachers = async (deptId) => {
        try {
            const res = await ApiService.get(`/users?role=Teacher&department=${deptId}`, token);
            setTeachers(res.users || []);
        } catch (error) {
            console.error('Teachers fetch failed:', error);
        }
    };

    const fetchTeacherSubjects = async (teacherId) => {
        try {
            const res = await ApiService.get(`/academic/teacher-subjects/${teacherId}`, token);
            setTeacherSubjects(res.data || []);
        } catch (error) {
            console.error('Teacher subjects fetch failed:', error);
            setTeacherSubjects([]);
        }
    };

    const fetchTimetable = async () => {
        if (!selection.department || !selection.teacher || !selection.year || !selection.semester) {
            showToast('Please select department, teacher, year, and semester first', 'error');
            return;
        }

        try {
            setLoading(true);
            const query = new URLSearchParams({
                department: selection.department,
                teacher: selection.teacher,
                year: selection.year,
                semester: selection.semester
            }).toString();

            const res = await ApiService.get(`/hod/timetable?${query}`, token);

            // Build a 5x6 grid (5 days × 6 periods)
            const emptyGrid = [];
            for (let d = 0; d < 5; d++) {
                for (let p = 0; p < 6; p++) {
                    emptyGrid.push({
                        day: days[d],
                        period: p + 1,
                        subject: '',
                        teacher: selection.teacher,
                        room: '',
                        type: ''
                    });
                }
            }

            if (res.data && res.data.length > 0) {
                // Overlay saved data on the empty grid
                const data = Array.isArray(res.data) ? res.data : [];
                data.forEach(entry => {
                    const dayIdx = days.indexOf(entry.day);
                    if (dayIdx >= 0 && entry.period >= 1 && entry.period <= 6) {
                        const idx = dayIdx * 6 + (entry.period - 1);
                        emptyGrid[idx] = {
                            ...emptyGrid[idx],
                            subject: typeof entry.subject === 'object' ? entry.subject?._id : entry.subject || '',
                            room: entry.room || '',
                        };
                    }
                });
            }

            setTimetable(emptyGrid);
            setIsLocked(false);
            showToast('Timetable grid loaded!');
        } catch (error) {
            console.error('Timetable fetch failed:', error);
            showToast('Failed to load timetable', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleAddPeriod = () => {
        if (!periodForm.day || !periodForm.period || !periodForm.subject) {
            showToast('Please select day, period, and subject', 'error');
            return;
        }

        const dayIdx = days.indexOf(periodForm.day);
        const periodIdx = parseInt(periodForm.period) - 1;
        const sub = teacherSubjects.find(s => s._id === periodForm.subject);
        const cellIdx = dayIdx * 6 + periodIdx;

        const newTimetable = [...timetable];
        newTimetable[cellIdx] = {
            ...newTimetable[cellIdx],
            subject: periodForm.subject,
            course: sub?.course || '',
            teacher: selection.teacher,
            room: periodForm.room,
        };
        setTimetable(newTimetable);

        // Reset period form (keep day for convenience)
        setPeriodForm(prev => ({ ...prev, period: '', subject: '', room: '' }));
        showToast('Period added to grid!');
    };

    const handleClearCell = (dayIdx, periodIdx) => {
        if (isLocked) return;
        const cellIdx = dayIdx * 6 + periodIdx;
        const newTimetable = [...timetable];
        newTimetable[cellIdx] = {
            ...newTimetable[cellIdx],
            subject: '',
            room: '',
        };
        setTimetable(newTimetable);
    };

    const saveTimetable = async () => {
        try {
            setSaving(true);

            await ApiService.post(`/hod/timetable`, {
                department: selection.department,
                teacher: selection.teacher,
                year: selection.year,
                semester: selection.semester,
                schedule: timetable
            }, token);

            showToast('Timetable saved successfully!');
            setIsLocked(true);
        } catch (error) {
            console.error('Save failed:', error);
            showToast('Failed to save timetable', 'error');
        } finally {
            setSaving(false);
        }
    };

    const getSubjectName = (subjectId) => {
        const sub = teacherSubjects.find(s => s._id === subjectId);
        return sub?.name || subjects.find(s => s._id === subjectId)?.name || '—';
    };

    const selectedTeacherName = teachers.find(t => t._id === selection.teacher)?.name || '';

    return (
        <div className="space-y-8 animate-fadeIn pb-24">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900">HOD Timetable Management</h1>
                    <p className="text-slate-500 font-medium">Design weekly period structures for teachers in your department</p>
                </div>
                {isLocked && (
                    <button
                        onClick={() => setIsLocked(false)}
                        className="flex items-center gap-2 px-6 py-2 bg-amber-100 text-amber-700 font-bold rounded-2xl hover:bg-amber-200 transition-all"
                    >
                        <Unlock size={18} />
                        Unlock to Edit
                    </button>
                )}
            </div>

            {/* ── STEP 1: Criteria Selection ── */}
            <div className={`bg-white p-8 rounded-[40px] border-2 transition-all duration-500 shadow-xl shadow-slate-200/50 ${isLocked ? 'grayscale opacity-50 pointer-events-none' : 'border-primary-100'}`}>
                <p className="text-xs font-black text-primary-600 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                    <span className="bg-primary-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">1</span>
                    Select Criteria
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Department */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-[0.2em] flex items-center gap-2">
                            <GraduationCap size={14} /> Department
                        </label>
                        <select
                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-[20px] font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary-100 appearance-none"
                            value={selection.department}
                            onChange={(e) => setSelection({ ...selection, department: e.target.value, teacher: '', year: '', semester: '' })}
                        >
                            <option value="">Select Dept</option>
                            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                        </select>
                    </div>

                    {/* Teacher */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-[0.2em] flex items-center gap-2">
                            <User size={14} /> Teacher
                        </label>
                        <select
                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-[20px] font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary-100"
                            value={selection.teacher}
                            onChange={(e) => setSelection({ ...selection, teacher: e.target.value })}
                            disabled={!selection.department}
                        >
                            <option value="">Select Teacher</option>
                            {teachers.map(t => (
                                <option key={t._id} value={t._id}>{t.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Academic Year */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-[0.2em]">Academic Year</label>
                        <div className="grid grid-cols-4 gap-2">
                            {[1, 2, 3, 4].map(y => (
                                <button
                                    key={y}
                                    onClick={() => setSelection({ ...selection, year: y })}
                                    className={`py-3 rounded-xl font-black text-sm transition-all ${selection.year === y ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                >
                                    Y{y}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Semester */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-[0.2em]">Semester</label>
                        <select
                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-[20px] font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary-100"
                            value={selection.semester}
                            onChange={(e) => setSelection({ ...selection, semester: e.target.value })}
                        >
                            <option value="">Select Sem</option>
                            {Array.from({ length: 8 }, (_, i) => `Semester ${i + 1}`).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>

                {/* Teacher Subjects Preview */}
                {selection.teacher && (
                    <div className="mt-6 p-4 bg-primary-50 rounded-2xl border border-primary-100">
                        <p className="text-xs font-black text-primary-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <BookOpen size={13} />
                            Subjects assigned to {selectedTeacherName || 'this teacher'}
                        </p>
                        {teacherSubjects.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {teacherSubjects.map(sub => (
                                    <span key={sub._id} className="px-3 py-1 bg-white text-primary-700 text-xs font-bold rounded-full border border-primary-200 shadow-sm">
                                        {sub.name} <span className="text-primary-400 font-mono">({sub.code})</span>
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 text-amber-600 text-sm font-medium">
                                <AlertCircle size={15} />
                                No subjects have been assigned to this teacher yet. Go to Faculty Management to assign subjects.
                            </div>
                        )}
                    </div>
                )}

                <div className="mt-8 flex justify-end">
                    <button
                        onClick={fetchTimetable}
                        disabled={!selection.department || !selection.teacher || !selection.year || !selection.semester || loading}
                        className="group flex items-center gap-3 bg-slate-900 text-white px-10 py-4 rounded-[20px] font-black hover:bg-primary-600 transition-all shadow-xl shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Loading...' : 'Initialize Timetable Grid'}
                        <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                    </button>
                </div>
            </div>

            {/* ── STEP 2: Add Period Panel (only when timetable loaded and teacher has subjects) ── */}
            {timetable && !isLocked && (
                <div className="bg-white p-8 rounded-[40px] border-2 border-emerald-100 shadow-xl shadow-emerald-100/30">
                    <p className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                        <span className="bg-emerald-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">2</span>
                        Add a Period
                    </p>

                    {teacherSubjects.length === 0 ? (
                        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-100 rounded-2xl text-amber-700 text-sm font-medium">
                            <AlertCircle size={18} className="flex-shrink-0" />
                            No subjects assigned to <strong>{selectedTeacherName}</strong>. Please assign subjects via Faculty Management before creating the timetable.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 items-end">
                            {/* Day */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] flex items-center gap-1">
                                    <Calendar size={12} /> Day
                                </label>
                                <select
                                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-[16px] font-bold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-100 appearance-none"
                                    value={periodForm.day}
                                    onChange={(e) => setPeriodForm({ ...periodForm, day: e.target.value })}
                                >
                                    <option value="">Select Day</option>
                                    {days.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>

                            {/* Period */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] flex items-center gap-1">
                                    <Clock size={12} /> Period
                                </label>
                                <select
                                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-[16px] font-bold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-100 appearance-none"
                                    value={periodForm.period}
                                    onChange={(e) => setPeriodForm({ ...periodForm, period: e.target.value })}
                                >
                                    <option value="">Select Period</option>
                                    {periods.map(p => <option key={p} value={p}>Period {p}</option>)}
                                </select>
                            </div>

                            {/* Subject — populated from teacher's assigned subjects */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] flex items-center gap-1">
                                    <BookOpen size={12} /> Subject
                                </label>
                                <select
                                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-[16px] font-bold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-100 appearance-none"
                                    value={periodForm.subject}
                                    onChange={(e) => {
                                        const sub = teacherSubjects.find(s => s._id === e.target.value);
                                        setPeriodForm({ ...periodForm, subject: e.target.value, room: sub?.room || '' });
                                    }}
                                >
                                    <option value="">Select Subject</option>
                                    {teacherSubjects.map(sub => (
                                        <option key={sub._id} value={sub._id}>
                                            {sub.name} — {sub.code}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Room */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] flex items-center gap-1">
                                    <MapPin size={12} /> Room (optional)
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Room 101"
                                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-[16px] font-bold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-100"
                                    value={periodForm.room}
                                    onChange={(e) => setPeriodForm({ ...periodForm, room: e.target.value })}
                                />
                            </div>

                            {/* Add Button */}
                            <button
                                onClick={handleAddPeriod}
                                disabled={!periodForm.day || !periodForm.period || !periodForm.subject}
                                className="flex items-center justify-center gap-2 bg-emerald-600 text-white px-6 py-3.5 rounded-[16px] font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Plus size={18} />
                                Add Period
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* ── STEP 3: Timetable Grid ── */}
            {timetable && (
                <div className="space-y-6 animate-slideUp">
                    <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-3">
                            <h2 className="text-2xl font-black text-slate-900">Weekly Schedule</h2>
                            {selectedTeacherName && (
                                <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-bold">
                                    {selectedTeacherName}
                                </span>
                            )}
                            <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-semibold">
                                Year {selection.year} · {selection.semester}
                            </span>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setIsLocked(!isLocked)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${
                                    isLocked
                                        ? 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200'
                                        : 'bg-green-100 text-green-600 hover:bg-green-200'
                                }`}
                            >
                                {isLocked ? <Unlock size={16} /> : <Lock size={16} />}
                                {isLocked ? 'Unlock' : 'Lock'}
                            </button>
                            {!isLocked && (
                                <button
                                    onClick={saveTimetable}
                                    disabled={saving}
                                    className="flex items-center gap-2 px-6 py-2 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary-200"
                                >
                                    {saving ? 'Saving...' : <><Save size={16} /> Save Schedule</>}
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="bg-white rounded-[30px] border-2 border-slate-200 overflow-hidden shadow-xl">
                        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
                            <div className="flex items-center gap-4 text-sm text-slate-500 font-medium">
                                <div className="flex items-center gap-2"><Calendar size={15} /><span>Mon – Fri</span></div>
                                <div className="flex items-center gap-2"><Clock size={15} /><span>6 Periods Daily</span></div>
                                <div className="flex items-center gap-2"><BookOpen size={15} /><span>{teacherSubjects.length} Subjects Available</span></div>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider w-28">Period</th>
                                        {days.map(day => (
                                            <th key={day} className="px-4 py-4 text-center text-xs font-black text-slate-500 uppercase tracking-wider">
                                                {day}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {periods.map(period => (
                                        <tr key={period} className="hover:bg-slate-50/60 transition-colors">
                                            <td className="px-6 py-4 text-sm font-black text-slate-600 bg-slate-50 border-r border-slate-200">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 text-xs font-black flex items-center justify-center">{period}</span>
                                                    <span>Period</span>
                                                </div>
                                            </td>
                                            {days.map((day, dayIdx) => {
                                                const cellIdx = dayIdx * 6 + (period - 1);
                                                const cell = timetable[cellIdx];
                                                const hasSubject = !!cell?.subject;

                                                return (
                                                    <td
                                                        key={`${day}-${period}`}
                                                        className="px-3 py-3 border-l border-slate-100"
                                                    >
                                                        <div className="min-h-[72px] flex items-center justify-center">
                                                            {hasSubject ? (
                                                                <div className="w-full p-3 rounded-xl bg-primary-50 border-2 border-primary-100 text-center relative group">
                                                                    <div className="font-black text-xs text-primary-800 leading-tight">
                                                                        {getSubjectName(cell.subject)}
                                                                    </div>
                                                                    {cell.room && (
                                                                        <div className="text-[10px] text-primary-500 font-semibold mt-1 flex items-center justify-center gap-1">
                                                                            <MapPin size={9} /> {cell.room}
                                                                        </div>
                                                                    )}
                                                                    {/* Clear button */}
                                                                    {!isLocked && (
                                                                        <button
                                                                            onClick={() => handleClearCell(dayIdx, period - 1)}
                                                                            className="absolute -top-2 -right-2 w-5 h-5 bg-rose-500 text-white rounded-full items-center justify-center hidden group-hover:flex shadow-md transition-all"
                                                                            title="Remove period"
                                                                        >
                                                                            <X size={10} />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <div className="w-full h-[72px] border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-300 text-xs font-semibold">
                                                                    {isLocked ? '' : 'Use form above'}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast */}
            {toast && (
                <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl text-white text-sm font-bold transition-all ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                    {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                    {toast.message}
                    <button onClick={() => setToast(null)} className="ml-1 hover:opacity-75">
                        <X size={15} />
                    </button>
                </div>
            )}
        </div>
    );
};

export default HODTimetableManager;
