import React, { useState, useEffect } from 'react';
import {
    Calendar as CalendarIcon, Users, CheckCircle, XCircle, AlertCircle,
    Filter, Download, ChevronLeft, ChevronRight, User as UserIcon,
    BookOpen, GraduationCap, Layers, ChevronDown, Search,
    Plus, Save, Printer, ArrowLeft, History, LayoutGrid, ListChecks, Clock
} from 'lucide-react';
import ApiService from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const TeacherAttendance = () => {
    const { user, token } = useAuth();
    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedYear, setSelectedYear] = useState('');
    const [selectedSemester, setSelectedSemester] = useState('');
    const [selectedPeriod, setSelectedPeriod] = useState('');
    const [attendanceData, setAttendanceData] = useState({}); // Date -> Period -> StudentId -> Status
    const [studentStats, setStudentStats] = useState({}); // studentId -> { monthly: %, overall: % }
    const [loading, setLoading] = useState(false);

    const periods = [1, 2, 3, 4, 5, 6];
    const [message, setMessage] = useState({ type: '', text: '' });

    // View States
    const [viewMode, setViewMode] = useState('calendar'); // 'calendar' or 'directory'
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);
    const [markingDate, setMarkingDate] = useState(null); // The date being marked

    // Search/Filter
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (user?.subjects) {
            setSubjects(user.subjects);
        } else {
            fetchTeacherProfile();
        }

        // Load persisted state (if exists) after a short delay or check
        const savedSubject = localStorage.getItem('teacher_selected_subject');
        const savedYear = localStorage.getItem('teacher_selected_year');
        const savedSemester = localStorage.getItem('teacher_selected_semester');
        const savedPeriod = localStorage.getItem('teacher_selected_period');

        if (savedSubject) setSelectedSubject(savedSubject);
        if (savedYear) setSelectedYear(savedYear || '');
        if (savedSemester) setSelectedSemester(savedSemester || '');
        if (savedPeriod) setSelectedPeriod(parseInt(savedPeriod));
    }, [user]);

    useEffect(() => {
        if (selectedSubject) {
            localStorage.setItem('teacher_selected_subject', selectedSubject);
            fetchStudents();
            fetchClassAttendance();
            fetchGlobalStats();
            if (!markingDate) setMarkingDate(new Date());
        }
    }, [selectedSubject, currentDate]);

    useEffect(() => {
        if (selectedYear) localStorage.setItem('teacher_selected_year', selectedYear);
        if (selectedSemester) localStorage.setItem('teacher_selected_semester', selectedSemester);
        if (selectedSubject || selectedYear || selectedSemester) fetchStudents();
    }, [selectedYear, selectedSemester]);

    useEffect(() => {
        if (selectedPeriod) localStorage.setItem('teacher_selected_period', selectedPeriod);
    }, [selectedPeriod]);

    useEffect(() => {
        if (viewMode === 'directory' && markingDate && selectedSubject) {
            fetchDayOverview();
        }
    }, [viewMode, markingDate, selectedSubject]);

    const fetchTeacherProfile = async () => {
        try {
            const res = await ApiService.get('/auth/me', token);
            if (res.success) {
                setSubjects(res.user?.subjects || []);
            }
        } catch (error) {
            console.error('Failed to fetch subjects:', error);
        }
    };

    const formatDateKey = (date) => {
        if (!date) return '';
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const fetchStudents = async () => {
        try {
            if (!selectedSubject) return;
            setLoading(true);

            const sub = subjects.find(s => s._id === selectedSubject);
            const deptId = sub?.department?._id || sub?.department || user?.department?._id || user?.department;
            const courseId = sub?.course?._id || sub?.course || '';
            const yearVal = selectedYear || sub?.year || '';
            const semVal = selectedSemester || sub?.semester || '';

            // Fetch students filtered by the selected criteria
            const query = new URLSearchParams();
            if (deptId) query.append('department', deptId);
            if (courseId) query.append('course', courseId);
            if (yearVal) query.append('year', yearVal);
            if (semVal) query.append('semester', semVal);
            query.append('role', 'Student');

            const res = await ApiService.get(`/attendance/department-students?${query.toString()}`, token);
            setStudents(res.data || []);
        } catch (error) {
            console.error('Failed to fetch students:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchClassAttendance = async () => {
        if (!selectedSubject) return;
        try {
            const month = currentDate.getMonth() + 1;
            const year = currentDate.getFullYear();
            const query = {
                subject: selectedSubject,
                month,
                year
            };
            if (selectedPeriod) query.period = selectedPeriod;

            const res = await ApiService.getSubjectMonthlyAttendance(token, query);

            const map = {};
            (res.data || []).forEach(record => {
                const dateKey = formatDateKey(record.date);
                if (!map[dateKey]) map[dateKey] = {};
                if (!map[dateKey][record.period]) map[dateKey][record.period] = {};

                record.records.forEach(r => {
                    const studentId = r.student._id || r.student;
                    map[dateKey][record.period][studentId] = r.status;
                });
            });
            setAttendanceData(map);
        } catch (error) {
            console.error('Failed to fetch attendance history:', error);
        }
    };

    const fetchDayOverview = async () => {
        if (!selectedSubject || !markingDate) return;
        try {
            const dateKey = markingDate.toISOString().split('T')[0];
            const res = await ApiService.getDayOverview(token, {
                subject: selectedSubject,
                date: dateKey
            });

            if (res.success) {
                setAttendanceData(prev => ({
                    ...prev,
                    [dateKey]: res.data
                }));
            }
        } catch (error) {
            console.error('Failed to fetch day overview:', error);
        }
    };

    const fetchGlobalStats = async () => {
        if (!selectedSubject) return;
        try {
            const sub = subjects.find(s => s._id === selectedSubject);
            const res = await ApiService.getStudentAttendanceSummary(token, {
                subject: selectedSubject,
                course: sub?.course?._id || sub?.course,
                department: user?.department?._id || user?.department,
                year: sub?.year,
                semester: sub?.semester
            });
            if (res.success) {
                const statsMap = {};
                res.data.forEach(s => {
                    statsMap[s.studentId] = s;
                });
                setStudentStats(statsMap);
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        }
    };

    const handleUpdateStatus = async (studentId, status, period) => {
        if (!markingDate || !selectedSubject) {
            setMessage({ type: 'error', text: 'Select a date and subject first' });
            return;
        }

        const dateKey = formatDateKey(markingDate);
        const sub = subjects.find(s => s._id === selectedSubject);

        try {
            await ApiService.post('/attendance/mark', {
                student: studentId,
                date: markingDate,
                status: status || 'Absent',
                subject: selectedSubject,
                period: period || selectedPeriod || 1,
                course: sub?.course?._id || sub?.course,
                department: user?.department?._id || user?.department,
                year: sub?.year || selectedYear,
                semester: sub?.semester || selectedSemester
            }, token);

            setAttendanceData(prev => {
                const newDateData = { ...(prev[dateKey] || {}) };
                const newPeriodData = { ...(newDateData[period] || {}) };
                newPeriodData[studentId] = status;
                newDateData[period] = newPeriodData;
                return { ...prev, [dateKey]: newDateData };
            });
        } catch (error) {
            console.error('Failed to mark attendance:', error);
            setMessage({ type: 'error', text: 'Failed to save attendance' });
        }
    };

    const handleBulkAttendance = async (status) => {
        if (!markingDate || !selectedSubject || !selectedPeriod) {
            setMessage({ type: 'error', text: 'Select date, subject, and period first' });
            return;
        }

        try {
            setLoading(true);
            const sub = subjects.find(s => s._id === selectedSubject);
            const dateKey = formatDateKey(markingDate);

            await Promise.all(students.map(student =>
                ApiService.post('/attendance/mark', {
                    student: student._id,
                    date: markingDate,
                    status: status,
                    subject: selectedSubject,
                    period: selectedPeriod,
                    course: sub?.course?._id || sub?.course,
                    department: user?.department?._id || user?.department,
                    year: sub?.year || selectedYear,
                    semester: sub?.semester || selectedSemester
                }, token)
            ));

            setAttendanceData(prev => {
                const newDateData = { ...(prev[dateKey] || {}) };
                const newPeriodData = { ...(newDateData[selectedPeriod] || {}) };
                students.forEach(s => {
                    newPeriodData[s._id] = status;
                });
                newDateData[selectedPeriod] = newPeriodData;
                return { ...prev, [dateKey]: newDateData };
            });
            setMessage({ type: 'success', text: `All students marked as ${status}` });
        } catch (error) {
            console.error('Bulk attendance failed:', error);
            setMessage({ type: 'error', text: 'Failed to update all students' });
        } finally {
            setLoading(false);
        }
    };

    const toggleAttendance = (studentId) => {
        if (!selectedPeriod) {
            setMessage({ type: 'error', text: 'Please select a period from the dropdown first' });
            return;
        }
        const dateKey = markingDate?.toISOString().split('T')[0];
        const currentStatus = attendanceData[dateKey]?.[selectedPeriod]?.[studentId];

        // Cycle: Unmarked -> Present -> Absent -> Present
        let nextStatus = 'Present';
        if (currentStatus === 'Present') nextStatus = 'Absent';
        else if (currentStatus === 'Absent') nextStatus = 'Present';

        handleUpdateStatus(studentId, nextStatus, selectedPeriod);
    };

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const days = [];
        for (let i = 0; i < firstDay.getDay(); i++) days.push(null);
        const lastDay = new Date(year, month + 1, 0).getDate();
        for (let i = 1; i <= lastDay; i++) days.push(new Date(year, month, i));
        return days;
    };

    const navigateMonth = (direction) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
        setCurrentDate(newDate);
    };

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* ALERT MESSAGE */}
            {message.text && (
                <div className={`p-4 rounded-2xl border flex items-center gap-3 animate-slideDown ${message.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'
                    }`}>
                    {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    <p className="font-bold text-sm">{message.text}</p>
                    <button onClick={() => setMessage({ type: '', text: '' })} className="ml-auto p-1 hover:bg-black/5 rounded-lg">
                        <XCircle size={14} />
                    </button>
                </div>
            )}

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900">Attendance Center</h1>
                    <p className="text-slate-500">Manage class-wide attendance through a unified calendar view</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <select
                        className={`px-5 py-3 rounded-2xl font-bold border-2 transition-all outline-none focus:ring-4 focus:ring-primary-100 ${!selectedSubject ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-white border-slate-100 text-slate-700'
                            }`}
                        value={selectedSubject}
                        onChange={(e) => {
                            setSelectedSubject(e.target.value);
                            setMarkingDate(new Date());
                        }}
                    >
                        <option value="">Subject...</option>
                        {subjects.map(s => (
                            <option key={s._id} value={s._id}>{s.name} ({s.course?.name || s.course || 'Subject'})</option>
                        ))}
                    </select>

                    <select
                        className="px-5 py-3 rounded-2xl font-bold border-2 border-slate-100 bg-white text-slate-700 outline-none focus:ring-4 focus:ring-primary-100"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                    >
                        <option value="">Year...</option>
                        {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                    </select>

                    <select
                        className="px-5 py-3 rounded-2xl font-bold border-2 border-slate-100 bg-white text-slate-700 outline-none focus:ring-4 focus:ring-primary-100"
                        value={selectedSemester}
                        onChange={(e) => setSelectedSemester(e.target.value)}
                    >
                        <option value="">Semester...</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                            <option key={s} value={s.toString()}>Semester {s}</option>
                        ))}
                    </select>

                    <select
                        className={`px-5 py-3 rounded-2xl font-bold border-2 transition-all outline-none focus:ring-4 focus:ring-primary-100 ${!selectedPeriod ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-white border-slate-100 text-slate-700'
                            }`}
                        value={selectedPeriod}
                        onChange={(e) => setSelectedPeriod(parseInt(e.target.value))}
                    >
                        <option value="">Period...</option>
                        {periods.map(p => <option key={p} value={p}>Period {p}</option>)}
                    </select>

                    <div className="bg-white p-1 rounded-2xl border border-slate-100 shadow-sm flex">
                        <button
                            onClick={() => setViewMode('calendar')}
                            className={`p-2 rounded-xl transition-all ${viewMode === 'calendar' ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' : 'text-slate-400 hover:bg-slate-50'}`}
                        >
                            <CalendarIcon size={20} />
                        </button>
                        <button
                            onClick={() => setViewMode('directory')}
                            className={`p-2 rounded-xl transition-all ${viewMode === 'directory' ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' : 'text-slate-400 hover:bg-slate-50'}`}
                        >
                            <ListChecks size={20} />
                        </button>
                    </div>
                </div>
            </div>

            {loading && !markingDate && (
                <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                    <div className="w-16 h-16 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin mb-4" />
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Synchronizing Student Data...</p>
                </div>
            )}

            {!selectedSubject ? (
                <div className="bg-amber-50 border-2 border-dashed border-amber-200 rounded-[40px] p-20 text-center animate-fadeIn">
                    <BookOpen size={64} className="mx-auto text-amber-200 mb-6" />
                    <h3 className="text-2xl font-black text-amber-800">Subject Not Selected</h3>
                    <p className="text-amber-600 max-w-sm mx-auto mt-2 font-medium">
                        Please pick a subject from the list to start viewing your class calendar and marking attendance.
                    </p>
                </div>
            ) : !selectedPeriod ? (
                <div className="bg-amber-50 border-2 border-dashed border-amber-200 rounded-[40px] p-20 text-center animate-fadeIn">
                    <Clock size={64} className="mx-auto text-amber-200 mb-6" />
                    <h3 className="text-2xl font-black text-amber-800">Period Not Selected</h3>
                    <p className="text-amber-600 max-w-sm mx-auto mt-2 font-medium">
                        Please select a class period to view or mark attendance for this subject.
                    </p>
                </div>
            ) : viewMode === 'calendar' ? (
                /* MAIN CLASS CALENDAR VIEW */
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    <div className="xl:col-span-2 space-y-6">
                        <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl overflow-hidden">
                            <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <button onClick={() => navigateMonth('prev')} className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-slate-200 transition-all"><ChevronLeft /></button>
                                    <h3 className="text-2xl font-black text-slate-800 min-w-[200px] text-center capitalize">
                                        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                                    </h3>
                                    <button onClick={() => navigateMonth('next')} className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-slate-200 transition-all"><ChevronRight /></button>
                                </div>
                                <div className="hidden md:flex gap-6">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200" />
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Marked</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-slate-200" />
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Available</span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-10">
                                <div className="grid grid-cols-7 gap-6 mb-8">
                                    {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
                                        <div key={d} className="text-center text-[10px] font-black text-slate-300 tracking-[0.2em]">{d}</div>
                                    ))}
                                </div>
                                <div className="grid grid-cols-7 gap-6">
                                    {getDaysInMonth(currentDate).map((date, i) => {
                                        if (!date) return <div key={i} />;
                                        const dateKey = formatDateKey(date);
                                        const dateRecords = attendanceData[dateKey]?.[selectedPeriod];
                                        const markedCount = dateRecords ? Object.keys(dateRecords).length : 0;
                                        const isMarked = markedCount > 0;
                                        const isActive = markingDate?.toDateString() === date.toDateString();
                                        const now = new Date();
                                        now.setHours(0, 0, 0, 0);
                                        const isToday = now.toDateString() === date.toDateString();
                                        const isFuture = date > now;

                                        return (
                                            <button
                                                key={i}
                                                onClick={() => !isFuture && setMarkingDate(date)}
                                                disabled={isFuture}
                                                className={`relative h-28 rounded-[32px] border-2 transition-all group overflow-hidden ${isFuture ? 'bg-slate-100 border-slate-100 opacity-50 cursor-not-allowed' :
                                                    isMarked ? 'bg-emerald-50 border-emerald-100 hover:border-emerald-300' :
                                                        'bg-slate-50 border-slate-50 hover:bg-white hover:border-slate-200'
                                                    } ${isActive ? 'ring-4 ring-primary-500/20 border-primary-500 bg-white' : ''}`}
                                            >
                                                <span className={`absolute top-4 left-6 text-xl font-black ${isMarked ? 'text-emerald-700' : 'text-slate-800'}`}>
                                                    {date.getDate()}
                                                </span>
                                                {isMarked && (
                                                    <div className="absolute bottom-4 left-6 flex items-center gap-1.5">
                                                        <div className="px-2 py-0.5 bg-emerald-500 text-[9px] font-black text-white rounded-lg uppercase tracking-tighter shadow-lg shadow-emerald-100">
                                                            {markedCount} Marked
                                                        </div>
                                                    </div>
                                                )}
                                                {isToday && <div className="absolute top-4 right-6 w-2 h-2 bg-primary-500 rounded-full animate-bounce shadow-lg shadow-primary-200" />}

                                                {/* Tooltip hint */}
                                                {!isMarked && (
                                                    <div className="absolute inset-0 bg-primary-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all transform scale-95 group-hover:scale-100">
                                                        <Plus size={24} />
                                                    </div>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SIDE PANEL: STUDENT LIST FOR SELECTED DATE */}
                    <div className="space-y-6">
                        {markingDate ? (
                            <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl overflow-hidden flex flex-col h-full animate-slideRight">
                                <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                                    <div>
                                        <h3 className="font-black text-slate-900">Marking Attendance</h3>
                                        <p className="text-xs font-bold text-primary-500 uppercase tracking-widest">{markingDate.toLocaleDateString('default', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                                    </div>
                                    <button onClick={() => setMarkingDate(null)} className="p-2 text-slate-400 hover:text-slate-900 rounded-xl hover:bg-white transition-all">
                                        <ArrowLeft size={18} />
                                    </button>
                                </div>
                                <div className="p-6 border-b border-slate-50">
                                    <div className="flex items-center gap-3">
                                        <div className="relative flex-1">
                                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                            <input
                                                type="text"
                                                placeholder="Quick search..."
                                                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleBulkAttendance('Present')}
                                                title="Mark All Present"
                                                className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all border border-emerald-100"
                                            >
                                                <CheckCircle size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleBulkAttendance('Absent')}
                                                title="Mark All Absent"
                                                className="p-3 bg-rose-50 text-rose-600 rounded-2xl hover:bg-rose-500 hover:text-white transition-all border border-rose-100"
                                            >
                                                <XCircle size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[600px]">
                                    {!students || students.length === 0 ? (
                                        <div className="py-20 text-center opacity-40">
                                            <Users size={48} className="mx-auto mb-4" />
                                            <p className="font-bold text-sm">No students found matching these criteria</p>
                                        </div>
                                    ) : (
                                        students.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase())).map(student => {
                                            const dateKey = formatDateKey(markingDate);
                                            const status = attendanceData[dateKey]?.[selectedPeriod]?.[student._id];

                                            return (
                                                <div key={student._id} className="p-4 bg-white rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group hover:shadow-md transition-all">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center font-black text-slate-400 text-sm group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
                                                            {student.name[0]}
                                                        </div>
                                                        <div>
                                                            <h4 className="text-sm font-black text-slate-900 line-clamp-1">{student.name}</h4>
                                                            <p className="text-[10px] font-bold text-slate-400">ROLL: {student.rollNumber}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-1.5 p-1 bg-slate-50 rounded-2xl border border-slate-100">
                                                        <button
                                                            onClick={() => handleUpdateStatus(student._id, 'Present', selectedPeriod)}
                                                            className={`p-2 rounded-xl transition-all ${status === 'Present' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'text-slate-400 hover:bg-white'}`}
                                                            title="Mark Present"
                                                        >
                                                            <CheckCircle size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleUpdateStatus(student._id, 'Absent', selectedPeriod)}
                                                            className={`p-2 rounded-xl transition-all ${status === 'Absent' ? 'bg-rose-500 text-white shadow-lg shadow-rose-200' : 'text-slate-400 hover:bg-white'}`}
                                                            title="Mark Absent"
                                                        >
                                                            <XCircle size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                                <div className="p-8 bg-slate-900 text-white">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Attendance Rate</span>
                                        <span className="text-lg font-black">{
                                            markingDate && attendanceData[formatDateKey(markingDate)] ?
                                                Math.round((Object.values(attendanceData[formatDateKey(markingDate)]?.[selectedPeriod] || {}).filter(s => s === 'Present').length / students.length) * 100 || 0) : 0
                                        }%</span>
                                    </div>
                                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-primary-500 transition-all duration-500"
                                            style={{
                                                width: `${markingDate && attendanceData[formatDateKey(markingDate)] ?
                                                    Math.round((Object.values(attendanceData[formatDateKey(markingDate)]?.[selectedPeriod] || {}).filter(s => s === 'Present').length / students.length) * 100 || 0) : 0}%`
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm p-12 text-center h-full flex flex-col items-center justify-center space-y-4">
                                <div className="w-20 h-20 bg-primary-50 text-primary-500 rounded-[30px] flex items-center justify-center animate-bounce">
                                    <CalendarIcon size={32} />
                                </div>
                                <h3 className="text-xl font-black text-slate-800">Select a Date</h3>
                                <p className="text-slate-400 text-sm font-medium">Click on any date in the calendar to start marking attendance for your students.</p>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                /* THE REQUESTED TABLE FORMAT (DAY OVERVIEW) */
                <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl overflow-hidden animate-fadeIn">
                    <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-primary-600 text-white rounded-2xl">
                                <ListChecks size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-slate-800">Daily Attendance Matrix</h3>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    {markingDate ? markingDate.toLocaleDateString('default', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Select a date on calendar first'}
                                </p>
                            </div>
                        </div>
                        {markingDate && (
                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-slate-400 uppercase">Class Average</p>
                                    <p className="text-lg font-black text-primary-600">
                                        {Math.round((Object.values(attendanceData[markingDate.toISOString().split('T')[0]] || {}).reduce((acc, periods) => acc + Object.values(periods).filter(s => s === 'Present').length, 0) / (students.length * 6 || 1)) * 100)}%
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {!markingDate ? (
                        <div className="p-20 text-center">
                            <CalendarIcon size={48} className="mx-auto text-slate-200 mb-4" />
                            <p className="text-slate-400 font-bold">Please select a date in Calendar mode first to view the full matrix</p>
                            <button onClick={() => setViewMode('calendar')} className="mt-4 text-primary-600 font-black text-sm hover:underline">Go to Calendar</button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 border-b border-slate-100">
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Roll Number</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Student Name</th>
                                        {periods.map(p => (
                                            <th key={p} className="px-4 py-5 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest border-l border-slate-100/50">
                                                Period {p}
                                            </th>
                                        ))}
                                        <th className="px-8 py-5 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest border-l border-slate-100">Stats</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {students.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase())).map(student => {
                                        const dateKey = markingDate.toISOString().split('T')[0];
                                        const dayData = attendanceData[dateKey] || {};

                                        // Calculate daily attendance for this student
                                        let presentCount = 0;
                                        periods.forEach(p => {
                                            if (dayData[p]?.[student._id] === 'Present') presentCount++;
                                        });
                                        const dailyRate = Math.round((presentCount / 6) * 100);

                                        return (
                                            <tr key={student._id} className="border-b border-slate-50 hover:bg-slate-50/30 transition-all group" style={{ height: '70px' }}>
                                                <td className="px-8 py-4 text-sm font-black text-slate-400">{student.rollNumber || 'N/A'}</td>
                                                <td className="px-8 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-black text-slate-400 text-xs text-center">
                                                            {student.name[0]}
                                                        </div>
                                                        <span className="text-sm font-bold text-slate-700">{student.name}</span>
                                                    </div>
                                                </td>
                                                {periods.map(p => {
                                                    const status = dayData[p]?.[student._id];
                                                    return (
                                                        <td key={p} className="px-4 py-4 border-l border-slate-100/50">
                                                            <div className="flex justify-center">
                                                                <button
                                                                    onClick={() => {
                                                                        // Cycle logic for matrix: Unmarked -> Present -> Absent -> Present
                                                                        let nextStatus = 'Present';
                                                                        if (status === 'Present') nextStatus = 'Absent';
                                                                        else if (status === 'Absent') nextStatus = 'Present';
                                                                        handleUpdateStatus(student._id, nextStatus, p);
                                                                    }}
                                                                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${status === 'Present' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' :
                                                                        status === 'Absent' ? 'bg-rose-500 text-white shadow-lg shadow-rose-200' :
                                                                            'bg-slate-100 text-slate-300 hover:bg-slate-200'
                                                                        }`}
                                                                >
                                                                    {status === 'Present' ? <CheckCircle size={14} /> : status === 'Absent' ? <XCircle size={14} /> : <Plus size={14} />}
                                                                </button>
                                                            </div>
                                                        </td>
                                                    );
                                                })}
                                                <td className="px-8 py-4 border-l border-slate-100">
                                                    <div className="flex items-center gap-6 justify-center">
                                                        <div className="text-center">
                                                            <div className={`text-xs font-black ${dailyRate > 75 ? 'text-emerald-600' : 'text-amber-600'}`}>{dailyRate}%</div>
                                                            <div className="text-[8px] font-bold text-slate-300 uppercase letter-spacing-tight">Today</div>
                                                        </div>
                                                        <div className="text-center border-l pl-4 border-slate-100/50">
                                                            <div className="text-xs font-black text-slate-700">{(studentStats[student._id]?.attendancePercentage) || 0}%</div>
                                                            <div className="text-[8px] font-bold text-slate-300 uppercase letter-spacing-tight">Month</div>
                                                        </div>
                                                        <div className="text-center border-l pl-4 border-slate-100/50">
                                                            <div className="text-xs font-black text-slate-400">{(studentStats[student._id]?.overallPercentage) || 0}%</div>
                                                            <div className="text-[8px] font-bold text-slate-300 uppercase letter-spacing-tight">Global</div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default TeacherAttendance;
