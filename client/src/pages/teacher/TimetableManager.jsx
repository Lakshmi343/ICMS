import React, { useState, useEffect } from 'react';
import {
    Calendar, Clock, MapPin, User, Plus, Save,
    Trash2, AlertCircle, CheckCircle, Search,
    Filter, MoreVertical, LayoutGrid, List,
    ChevronDown, GraduationCap, Layers, ArrowRight,
    Lock, Unlock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const TimetableManager = () => {
    const { token, user } = useAuth();
    const [timetable, setTimetable] = useState(null);
    const [departments, setDepartments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Initial Criteria Selection
    const [selection, setSelection] = useState({
        department: user?.department?._id || user?.department || '',
        course: '',
        year: '',
        semester: '',
        type: 'Regular'
    });

    const [isLocked, setIsLocked] = useState(false);

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const periods = [1, 2, 3, 4, 5, 6];

    useEffect(() => {
        fetchInitialData();
    }, [token]);

    useEffect(() => {
        if (selection.department) {
            fetchCourses(selection.department);
            fetchTeachers(selection.department);
            fetchSubjects(selection.department);
        }
    }, [selection.department]);

    const fetchInitialData = async () => {
        try {
            const deptRes = await ApiService.get('/academic/departments', token);
            setDepartments(deptRes.data || []);
        } catch (error) {
            console.error('Initial fetch failed:', error);
        }
    };

    const fetchCourses = async (deptId) => {
        try {
            const res = await ApiService.get(`/academic/courses?department=${deptId}`, token);
            setCourses(res.data || []);
        } catch (error) {
            console.error('Courses fetch failed:', error);
        }
    };

    const fetchSubjects = async (deptId) => {
        try {
            const res = await ApiService.get(`/academic/subjects?department=${deptId}`, token);
            setSubjects(res.data || []);
        } catch (error) {
            console.error('Subjects fetch failed:', error);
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

    const fetchTimetable = async () => {
        if (!selection.department || !selection.course || !selection.year || !selection.semester) {
            alert('Please select all required details first');
            return;
        }

        try {
            setLoading(true);
            const query = new URLSearchParams(selection).toString();
            const res = await ApiService.get(`/teacher/timetable?${query}`, token);

            if (res.data) {
                setTimetable(res.data);
            } else {
                // Initialize empty 6x5 grid
                const emptySchedule = [];
                days.forEach(day => {
                    periods.forEach(period => {
                        emptySchedule.push({
                            day,
                            period,
                            startTime: getTimeForPeriod(period).start,
                            endTime: getTimeForPeriod(period).end,
                            subject: '',
                            teacher: '',
                            room: ''
                        });
                    });
                });
                setTimetable({ ...selection, schedule: emptySchedule });
            }
            setIsLocked(true);
        } catch (error) {
            console.error('Timetable fetch failed:', error);
        } finally {
            setLoading(false);
        }
    };

    const getTimeForPeriod = (p) => {
        const slots = {
            1: { start: '09:00', end: '10:00' },
            2: { start: '10:00', end: '11:00' },
            3: { start: '11:00', end: '12:00' },
            4: { start: '13:00', end: '14:00' },
            5: { start: '14:00', end: '15:00' },
            6: { start: '15:00', end: '16:00' }
        };
        return slots[p];
    };

    const handleUpdateSlot = (day, period, field, value) => {
        const newTimetable = { ...timetable };
        const index = newTimetable.schedule.findIndex(s => s.day === day && s.period === period);
        if (index > -1) {
            newTimetable.schedule[index][field] = value;
            setTimetable(newTimetable);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            await ApiService.post('/teacher/timetable', timetable, token);
            alert('Timetable published successfully!');
        } catch (error) {
            console.error('Save failed:', error);
            alert('Failed to save timetable');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-8 animate-fadeIn pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900">Academic Timetable</h1>
                    <p className="text-slate-500 font-medium">Design weekly period structures for your department</p>
                </div>
                {isLocked && (
                    <button
                        onClick={() => setIsLocked(false)}
                        className="flex items-center gap-2 px-6 py-2 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200"
                    >
                        <Unlock size={18} />
                        Unlock Filters
                    </button>
                )}
            </div>

            {/* Selection Engine */}
            <div className={`bg-white p-8 rounded-[40px] border-2 transition-all duration-500 shadow-xl shadow-slate-200/50 ${isLocked ? 'grayscale opacity-50 pointer-events-none' : 'border-primary-100'}`}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-[0.2em] flex items-center gap-2">
                            <GraduationCap size={14} /> Department
                        </label>
                        <select
                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-[20px] font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary-100 appearance-none"
                            value={selection.department}
                            onChange={(e) => setSelection({ ...selection, department: e.target.value, course: '' })}
                        >
                            <option value="">Select Dept</option>
                            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-[0.2em] flex items-center gap-2">
                            <Layers size={14} /> Course
                        </label>
                        <select
                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-[20px] font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary-100"
                            value={selection.course}
                            onChange={(e) => setSelection({ ...selection, course: e.target.value })}
                        >
                            <option value="">Select Course</option>
                            {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                    </div>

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

                <div className="mt-8 flex justify-end">
                    <button
                        onClick={fetchTimetable}
                        disabled={loading}
                        className="group flex items-center gap-3 bg-slate-900 text-white px-10 py-4 rounded-[20px] font-black hover:bg-primary-600 transition-all shadow-xl shadow-slate-200"
                    >
                        {loading ? 'Fetching...' : 'Initialize Grid'}
                        <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                    </button>
                </div>
            </div>

            {/* THE PERIOD GRID */}
            {timetable && (
                <div className="space-y-6 animate-slideUp">
                    <div className="flex items-center justify-between px-4">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-primary-100 text-primary-600 rounded-2xl">
                                <Clock size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-slate-800">Weekly Matrix</h3>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">6 Periods • Mon to Fri</p>
                            </div>
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center gap-3 bg-primary-600 text-white px-8 py-4 rounded-[24px] font-black hover:bg-primary-700 transition-all shadow-xl shadow-primary-200 disabled:opacity-50"
                        >
                            <Save size={20} />
                            {saving ? 'Publishing...' : 'Publish Timetable'}
                        </button>
                    </div>

                    <div className="overflow-x-auto pb-8">
                        <div className="inline-grid grid-cols-[100px_repeat(5,1fr)] gap-4 min-w-[1200px]">
                            {/* Header Column/Rows */}
                            <div className="h-14" /> {/* Empty corner */}
                            {days.map(day => (
                                <div key={day} className="h-14 flex items-center justify-center bg-slate-900 text-white rounded-[20px] text-xs font-black uppercase tracking-widest shadow-lg">
                                    {day}
                                </div>
                            ))}

                            {/* Grid Content */}
                            {periods.map(period => (
                                <React.Fragment key={period}>
                                    {/* Period Label */}
                                    <div className="flex flex-col items-center justify-center bg-white border border-slate-100 rounded-[24px] shadow-sm">
                                        <span className="text-2xl font-black text-slate-800">{period}</span>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase">Period</span>
                                        <span className="text-[9px] font-bold text-primary-500 mt-1">{getTimeForPeriod(period).start}</span>
                                    </div>

                                    {/* Day Cells */}
                                    {days.map(day => {
                                        const slot = timetable.schedule.find(s => s.day === day && s.period === period);
                                        return (
                                            <div key={`${day}-${period}`} className="bg-white p-5 rounded-[32px] border border-slate-100 shadow-sm hover:border-primary-300 hover:shadow-xl hover:shadow-primary-100/20 transition-all group group-hover:z-10 bg-gradient-to-br from-white to-slate-50/30">
                                                <div className="space-y-4">
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Subject</label>
                                                        <select
                                                            className="w-full bg-slate-50 border-none rounded-xl py-2 px-3 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                                                            value={slot?.subject || ''}
                                                            onChange={(e) => handleUpdateSlot(day, period, 'subject', e.target.value)}
                                                        >
                                                            <option value="">Vacant</option>
                                                            {subjects.map(s => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
                                                        </select>
                                                    </div>

                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Teacher</label>
                                                        <select
                                                            className="w-full bg-slate-50 border-none rounded-xl py-2 px-3 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                                                            value={slot?.teacher || ''}
                                                            onChange={(e) => handleUpdateSlot(day, period, 'teacher', e.target.value)}
                                                        >
                                                            <option value="">Not Assigned</option>
                                                            {teachers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                                                        </select>
                                                    </div>

                                                    <div className="relative pt-2">
                                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1 text-slate-300 transition-colors group-hover:text-primary-400" size={12} />
                                                        <input
                                                            type="text"
                                                            placeholder="Room No"
                                                            className="w-full bg-transparent border-b border-slate-100 py-1.5 pl-8 text-xs font-bold text-slate-600 outline-none focus:border-primary-500 transition-all"
                                                            value={slot?.room || ''}
                                                            onChange={(e) => handleUpdateSlot(day, period, 'room', e.target.value)}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TimetableManager;
