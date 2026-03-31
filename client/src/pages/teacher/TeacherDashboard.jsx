import React, { useState, useEffect } from 'react';
import {
    Users, BookOpen, CheckCircle, Clock, TrendingUp,
    Calendar, FileText, Megaphone, Bell, Award, ArrowRight,
    ClipboardList, Send, BarChart2, ChevronLeft, ChevronRight,
    XCircle, User, Target, BarChart3, Layers, LayoutList,
    CreditCard, MessageSquare, MapPin
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import { useNavigate } from 'react-router-dom';
import PendingTasks from '../../components/common/PendingTasks';

const StatCard = ({ icon: Icon, label, value, change, color }) => {
    const palette = {
        indigo: 'from-indigo-500 to-indigo-700 bg-indigo-600',
        purple: 'from-purple-500 to-purple-700 bg-purple-600',
        emerald: 'from-emerald-500 to-teal-600 bg-emerald-600',
        amber: 'from-amber-400 to-orange-500 bg-amber-500',
    };

    return (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${palette[color]?.split(' ')[0]} ${palette[color]?.split(' ')[1]} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                    <Icon size={22} />
                </div>
            </div>
            <p className="text-3xl font-black text-gray-900">{value}</p>
            <p className="text-sm font-medium text-gray-500 mt-1">{label}</p>
            {change && <p className="text-xs text-emerald-600 mt-2 font-medium">{change}</p>}
        </div>
    );
};

const TeacherDashboard = () => {
    const { token, user } = useAuth();
    const navigate = useNavigate();
    const [timeOfDay] = useState(() => {
        const h = new Date().getHours();
        return h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening';
    });

    const [analytics, setAnalytics] = useState(null);
    const [assignments, setAssignments] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);

    // Attendance related states
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [attendance, setAttendance] = useState({});
    const [showAttendanceModal, setShowAttendanceModal] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [attendanceLoading, setAttendanceLoading] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState(user?.subjects?.[0]?._id || user?.subjects?.[0] || '');
    const [selectedPeriod, setSelectedPeriod] = useState(1);

    const [marksLoading, setMarksLoading] = useState(false);
    const [internalMarks, setInternalMarks] = useState([]);
    const [myTimetable, setMyTimetable] = useState([]);

    // Manual assignment submission states
    const [showManualAssignmentModal, setShowManualAssignmentModal] = useState(false);
    const [selectedStudentForAssignment, setSelectedStudentForAssignment] = useState(null);
    const [manualNote, setManualNote] = useState('');
    const [manualAssignmentId, setManualAssignmentId] = useState('');
    const [manualLoading, setManualLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        const loadAll = async () => {
            try {
                setLoading(true);
                const deptId = user?.department?._id || user?.department;
                const [analyticsRes, asgRes, notifRes, annRes, studentsRes, marksRes, timetableRes] = await Promise.allSettled([
                    ApiService.getTeacherAnalytics(token),
                    ApiService.getTeacherAssignments(token),
                    ApiService.getTeacherNotifications(token),
                    ApiService.get('/announcements', token),
                    ApiService.get(`/attendance/department-students?department=${deptId}${user?.course ? `&course=${user.course?._id || user.course}` : ''}`, token),
                    ApiService.get(`/marks/teacher/department?department=${deptId}${user?.course ? `&course=${user.course?._id || user.course}` : ''}`, token),
                    ApiService.get('/teacher/my-timetable', token)
                ]);

                if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value?.data);
                if (asgRes.status === 'fulfilled') setAssignments(asgRes.value?.data || []);
                if (notifRes.status === 'fulfilled') setNotifications(notifRes.value?.data || []);
                if (annRes.status === 'fulfilled') setAnnouncements(annRes.value?.data || []);
                if (timetableRes.status === 'fulfilled') setMyTimetable(timetableRes.value?.data || []);
                if (studentsRes.status === 'fulfilled') {
                    setStudents(studentsRes.value?.data || []);
                }

                let marksWereRetried = false;
                if (studentsRes.status === 'fulfilled' && (studentsRes.value?.data?.length === 0) && user?.subjects?.length > 0) {
                    const firstSub = user.subjects[0];
                    const targetDept = firstSub?.department?._id || firstSub?.department || deptId;
                    if (targetDept !== deptId) {
                        const retryRes = await ApiService.get(`/attendance/department-students?department=${targetDept}${user?.course ? `&course=${user.course?._id || user.course}` : ''}`, token);
                        if (retryRes.data?.length > 0) setStudents(retryRes.data);

                        const retryMarksRes = await ApiService.get(`/marks/teacher/department?department=${targetDept}${user?.course ? `&course=${user.course?._id || user.course}` : ''}`, token).catch(() => null);
                        if (retryMarksRes && retryMarksRes.data?.length > 0) {
                            setInternalMarks(retryMarksRes.data);
                            marksWereRetried = true;
                        }
                    }
                }
                if (marksRes.status === 'fulfilled' && !marksWereRetried) setInternalMarks(marksRes.value?.data || []);
            } finally {
                setLoading(false);
            }
        };
        if (user?.subjects?.length > 0 && !selectedSubject) {
            setSelectedSubject(user.subjects[0]._id || user.subjects[0]);
        }
        loadAll();
    }, [token, user?.department?._id, user?.department, user?.subjects, selectedSubject]);

    const formatDateKey = (date) => {
        if (!date) return '';
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const fetchStudentAttendance = async (studentId, month, year, subjectId) => {
        try {
            if (!studentId) return;
            setAttendanceLoading(true);
            let url = `/attendance/student/${studentId}?month=${month}&year=${year}`;
            if (subjectId) url += `&subject=${subjectId}`;

            const response = await ApiService.get(url, token);
            const historyMap = {};
            if (response.data && Array.isArray(response.data)) {
                response.data.forEach(record => {
                    const dateKey = formatDateKey(record.date);
                    historyMap[dateKey] = record.status;
                });
            }
            setAttendance(historyMap);
        } catch (error) {
            console.error('Failed to fetch attendance:', error);
        } finally {
            setAttendanceLoading(false);
        }
    };

    useEffect(() => {
        if (showAttendanceModal && selectedStudent) {
            const month = currentDate.getMonth() + 1;
            const year = currentDate.getFullYear();
            fetchStudentAttendance(selectedStudent._id, month, year, selectedSubject);
        }
    }, [showAttendanceModal, selectedStudent, currentDate, selectedSubject, token]);

    const handleMarkAttendance = (student) => {
        setSelectedStudent(student);
        setShowAttendanceModal(true);
    };

    const handleDateClick = (date) => {
        if (!selectedStudent) return;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const compareDate = new Date(date);
        compareDate.setHours(0, 0, 0, 0);
        if (compareDate > today) return;

        const dateKey = formatDateKey(date);
        const currentStatus = attendance[dateKey];
        let newStatus = currentStatus === 'Present' ? 'Absent' : 'Present';

        setAttendance(prev => ({ ...prev, [dateKey]: newStatus }));
        saveAttendanceForDate(selectedStudent._id, dateKey, newStatus);
    };

    const saveAttendanceForDate = async (studentId, date, status) => {
        try {
            if (!selectedSubject) return;
            const deptId = user?.department?._id || user?.department;
            await ApiService.post('/teacher/attendance', {
                student: studentId,
                date,
                status,
                department: deptId,
                subject: selectedSubject,
                period: selectedPeriod || 1
            }, token);
        } catch (error) {
            console.error('Failed to save attendance:', error);
        }
    };

    const handleOpenManualAssignment = (student) => {
        setSelectedStudentForAssignment(student);
        setShowManualAssignmentModal(true);
        if (assignments.length > 0) {
            setManualAssignmentId(assignments[0]._id);
        }
    };

    const handleSubmitManualAssignment = async () => {
        if (!manualAssignmentId) return;
        try {
            setManualLoading(true);
            await ApiService.teacherSubmitAssignmentForStudent(token, manualAssignmentId, selectedStudentForAssignment._id, {
                note: manualNote
            });
            setSuccessMessage(`Successfully submitted for ${selectedStudentForAssignment.name}`);
            setManualNote('');
            setTimeout(() => {
                setShowManualAssignmentModal(false);
                setSuccessMessage('');
            }, 2000);

            const asgRes = await ApiService.getTeacherAssignments(token);
            setAssignments(asgRes.data || []);
        } catch (error) {
            console.error('Submission error:', error);
        } finally {
            setManualLoading(false);
        }
    };

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        const days = [];
        for (let i = 0; i < startingDayOfWeek; i++) days.push(null);
        for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
        return days;
    };

    const getAttendanceStatus = (date) => {
        const dateKey = formatDateKey(date);
        return attendance[dateKey];
    };

    const calculateAttendanceStats = () => {
        const totalDays = Object.keys(attendance).length;
        const presentDays = Object.values(attendance).filter(status => status === 'Present' || status === 'Late' || status === 'Excused').length;
        const absentDays = Object.values(attendance).filter(status => status === 'Absent').length;
        const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;
        return { totalDays, presentDays, absentDays, percentage };
    };

    const navigateMonth = (direction) => {
        const newDate = new Date(currentDate);
        if (direction === 'prev') {
            newDate.setMonth(newDate.getMonth() - 1);
        } else {
            newDate.setMonth(newDate.getMonth() + 1);
        }
        setCurrentDate(newDate);
        if (selectedStudent) {
            const month = newDate.getMonth() + 1;
            const year = newDate.getFullYear();
            fetchStudentAttendance(selectedStudent._id, month, year, selectedSubject);
        }
    };

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    const pendingGrading = assignments.reduce((sum, a) =>
        sum + (a.submissions?.filter(s => ['Submitted', 'Late'].includes(s.status)).length || 0), 0);
    const totalStudentsCount = students.length || '—';

    const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const todaysClasses = myTimetable?.filter(slot => 
        slot.day?.toLowerCase() === todayName.toLowerCase() && 
        (slot.subject || slot.room)
    )?.sort((a, b) => a.period - b.period) || [];

    return (
        <div className="space-y-8">
            {/* Welcome Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-purple-700 p-8 text-white shadow-xl">
                <div className="relative z-10">
                    <p className="text-indigo-200 text-sm font-medium mb-1">Faculty Portal</p>
                    <h1 className="text-3xl font-black mb-2">
                        {timeOfDay}, {user?.name?.split(' ')[0] || 'Professor'} 👋
                    </h1>
                    <p className="text-indigo-100 text-base">
                        You have <span className="font-bold text-white">{pendingGrading} submissions</span> to grade and <span className="font-bold text-white">{assignments.length}</span> active assignments.
                    </p>
                    <div className="flex flex-wrap gap-4 mt-5">
                        <div className="bg-white/15 rounded-xl px-4 py-2 backdrop-blur-sm text-sm">
                            📅 {new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div className="bg-white/15 rounded-xl px-4 py-2 backdrop-blur-sm text-sm">
                            🎓 {user?.department?.name || 'Department'}
                        </div>
                    </div>
                </div>
                <div className="absolute -right-16 -top-16 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
                <div className="absolute -left-16 -bottom-16 w-48 h-48 bg-white/5 rounded-full blur-2xl" />
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard icon={FileText} label="Active Assignments" value={assignments.length} change="Manage & track" color="indigo" />
                <StatCard icon={Users} label="Total Students" value={totalStudentsCount} change="Your department" color="emerald" />
                <StatCard icon={BookOpen} label="Assigned Subjects" value={user?.subjects?.length || 0} change="Your department workload" color="amber" />
            </div>

            {/* Assigned Subjects Section */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="font-bold text-gray-900 flex items-center gap-2">
                        <BookOpen size={18} className="text-primary-600" /> My Assigned Subjects
                    </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {user?.subjects && user.subjects.length > 0 ? (
                        user.subjects.map((subject, idx) => (
                            <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all group">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-slate-900 group-hover:text-primary-700 transition-colors">
                                        {typeof subject === 'object' ? subject.name : subject}
                                    </h3>
                                    <span className="px-2 py-0.5 bg-white text-[10px] font-bold text-slate-500 rounded border border-slate-200">
                                        {typeof subject === 'object' ? subject.code : 'CODE'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 text-xs text-slate-500">
                                    <span className="flex items-center gap-1">
                                        <Clock size={12} /> Sem {typeof subject === 'object' ? subject.semester : 'N/A'}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Target size={12} /> {typeof subject === 'object' ? subject.year : 'N/A'} Year
                                    </span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-8 text-center bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 italic">
                            No subjects assigned yet. Please contact your HOD.
                        </div>
                    )}
                </div>
            </div>

            {/* Today's Timetable Section */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="font-bold text-gray-900 flex items-center gap-2">
                        <Clock size={18} className="text-amber-500" /> Today's Classes ({todayName})
                    </h2>
                </div>
                {loading ? (
                    <div className="space-y-3">
                        {[1, 2].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}
                    </div>
                ) : todaysClasses.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-500">
                        <Calendar size={32} className="mx-auto mb-2 text-slate-300" />
                        <p className="font-bold text-slate-600">No classes scheduled for today.</p>
                        <p className="text-xs text-slate-400 mt-1">
                            {myTimetable?.length > 0
                                ? "You have other classes this week, but nothing for today."
                                : "No timetable has been published for you yet."}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {todaysClasses.map((cls, idx) => (
                            <div key={idx} className="relative flex flex-col p-4 bg-white border border-slate-100 shadow-sm rounded-xl overflow-hidden hover:shadow-md hover:border-amber-200 transition-all">
                                <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">Period {cls.period}</span>
                                        <h3 className="font-bold text-slate-900 leading-tight">{cls.subject?.name || 'Unknown Subject'}</h3>
                                    </div>
                                    <div className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-bold text-slate-600">
                                        {cls.startTime} - {cls.endTime}
                                    </div>
                                </div>
                                <div className="mt-auto pt-3 border-t border-slate-50 flex items-center justify-between text-xs text-slate-500">
                                    <span className="flex items-center gap-1.5 font-medium">
                                        <Users size={14} className="text-slate-400" /> {cls.classInfo?.course?.code || cls.classInfo?.course?.name} (Yr {cls.classInfo?.year})
                                    </span>
                                    <span className="flex items-center gap-1.5 font-medium px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md">
                                        <MapPin size={12} /> {cls.room || 'TBD'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Attendance Section */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="font-bold text-gray-900 flex items-center gap-2">
                        <ClipboardList size={18} className="text-emerald-600" /> Mark Attendance - {user?.department?.name || 'Your Department'}
                    </h2>
                    <button onClick={() => navigate('/teacher/attendance')} className="text-sm text-emerald-600 hover:text-emerald-800 font-medium flex items-center gap-1">
                        View All <ArrowRight size={14} />
                    </button>
                </div>
                {loading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}
                    </div>
                ) : students.length === 0 ? (
                    <div className="text-center py-10 text-gray-400">
                        <Users size={36} className="mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No students found in your department</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {students.slice(0, 5).map(student => (
                            <div key={student._id} className="flex items-center justify-between p-4 bg-gray-50/80 rounded-xl hover:bg-emerald-50/50 transition-colors border border-transparent hover:border-emerald-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                                        <span className="text-emerald-600 font-semibold text-sm">{student.name?.charAt(0)?.toUpperCase()}</span>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">{student.name}</p>
                                        <p className="text-sm text-gray-500">{student.rollNumber} • {student.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => handleMarkAttendance(student)} className="flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium">
                                        <Calendar size={14} /> Mark Attendance
                                    </button>
                                    <button onClick={() => handleOpenManualAssignment(student)} className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium">
                                        <FileText size={14} /> Submit
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Internal Marks Section */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="font-bold text-gray-900 flex items-center gap-2">
                        <Target size={18} className="text-blue-600" /> Internal Marks - {user?.department?.name || 'Your Department'}
                    </h2>
                    <button onClick={() => navigate('/teacher/internal-marks')} className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1">
                        View All <ArrowRight size={14} />
                    </button>
                </div>
                {marksLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}
                    </div>
                ) : internalMarks.length === 0 ? (
                    <div className="text-center py-10 text-gray-400">
                        <Target size={36} className="mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No internal marks data available</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {internalMarks.slice(0, 5).map((mark, index) => {
                            const percentage = mark.maxMarks > 0 ? Math.round((mark.marksObtained / mark.maxMarks) * 100) : 0;
                            return (
                                <div key={index} className="flex items-center justify-between p-4 bg-gray-50/80 rounded-xl hover:bg-blue-50/50 transition-colors border border-transparent hover:border-blue-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <span className="text-blue-600 font-semibold text-sm">{mark.student?.name?.charAt(0)?.toUpperCase() || 'S'}</span>
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{mark.student?.name}</p>
                                            <p className="text-sm text-gray-500">{mark.subject} • {mark.examType}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="text-right">
                                            <p className="text-sm font-bold text-blue-700">{mark.marksObtained}/{mark.maxMarks}</p>
                                            <p className="text-xs text-gray-400">{percentage}%</p>
                                        </div>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${percentage >= 75 ? 'bg-green-100 text-green-600' : percentage >= 60 ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'}`}>
                                            {percentage >= 75 ? 'Excellent' : percentage >= 60 ? 'Good' : 'Needs Improvement'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* HOD Tasks */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
                    <PendingTasks isStudent={false} />
                </div>

                {/* Recent Assignments */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="font-bold text-gray-900 flex items-center gap-2">
                            <FileText size={18} className="text-indigo-600" /> Recent Assignments
                        </h2>
                        <button onClick={() => navigate('/teacher/assignments')} className="text-sm text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1">
                            View All <ArrowRight size={14} />
                        </button>
                    </div>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}
                        </div>
                    ) : assignments.length === 0 ? (
                        <div className="text-center py-10 text-gray-400">
                            <FileText size={36} className="mx-auto mb-2 opacity-30" />
                            <p className="text-sm">No assignments yet</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {assignments.slice(0, 5).map(a => {
                                const total = a.submissions?.length || 0;
                                const submitted = a.submissions?.filter(s => ['Submitted', 'Late', 'Graded'].includes(s.status)).length || 0;
                                const rate = total > 0 ? Math.round((submitted / total) * 100) : 0;
                                const isOverdue = new Date(a.dueDate) < new Date();

                                return (
                                    <div key={a._id} onClick={() => navigate('/teacher/assignments')} className="flex items-center justify-between p-4 bg-gray-50/80 rounded-xl hover:bg-indigo-50/50 transition-colors cursor-pointer border border-transparent hover:border-indigo-100">
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-gray-900 text-sm truncate">{a.title}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">{a.subject} • {total} students</p>
                                        </div>
                                        <div className="flex items-center gap-3 ml-3">
                                            <div className="text-right">
                                                <p className="text-sm font-bold text-indigo-700">{rate}%</p>
                                                <p className="text-xs text-gray-400">submitted</p>
                                            </div>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${isOverdue ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                                                {isOverdue ? 'Overdue' : 'Active'}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Attendance Modal */}
            {showAttendanceModal && selectedStudent && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                                        <span className="text-emerald-600 font-bold text-lg">{selectedStudent.name?.charAt(0)?.toUpperCase()}</span>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800">{selectedStudent.name}</h3>
                                        <p className="text-sm text-gray-500">Roll No: {selectedStudent.rollNumber}</p>
                                    </div>
                                </div>
                                <button onClick={() => setShowAttendanceModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                                    <XCircle size={20} className="text-gray-500" />
                                </button>
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-slate-50 border-b border-gray-200 flex flex-wrap items-center gap-4">
                            <div className="flex-1 min-w-[200px]">
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Subject</label>
                                <select className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none" value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}>
                                    <option value="">Select Subject...</option>
                                    {user?.subjects?.map((sub, idx) => (
                                        <option key={idx} value={typeof sub === 'object' ? sub._id : sub}>
                                            {typeof sub === 'object' ? sub.name : sub}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="w-32">
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Period</label>
                                <select className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none" value={selectedPeriod} onChange={(e) => setSelectedPeriod(parseInt(e.target.value))}>
                                    {[1, 2, 3, 4, 5, 6].map(p => (
                                        <option key={p} value={p}>Period {p}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="p-4 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <button onClick={() => navigateMonth('prev')} className="p-2 hover:bg-gray-100 rounded"><ChevronLeft size={20} /></button>
                                <h4 className="text-lg font-semibold text-gray-800">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h4>
                                <button onClick={() => navigateMonth('next')} className="p-2 hover:bg-gray-100 rounded"><ChevronRight size={20} /></button>
                            </div>
                        </div>

                        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200 text-center">
                            {(() => {
                                const stats = calculateAttendanceStats();
                                return (
                                    <div className="flex items-center justify-center gap-6 text-sm">
                                        <span className="text-gray-500">Present: <span className="font-semibold text-green-600">{stats.presentDays}</span></span>
                                        <span className="text-gray-500">Absent: <span className="font-semibold text-red-600">{stats.absentDays}</span></span>
                                        <span className="text-gray-500">Total: <span className="font-semibold">{stats.totalDays}</span></span>
                                        <span className="text-gray-500">Percentage: <span className="font-semibold">{stats.percentage}%</span></span>
                                    </div>
                                );
                            })()}
                        </div>

                        <div className="p-6">
                            {attendanceLoading ? (
                                <div className="flex justify-center py-8">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-7 gap-1">
                                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                        <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">{day}</div>
                                    ))}
                                    {getDaysInMonth(currentDate).map((date, index) => {
                                        if (!date) return <div key={`empty-${index}`} className="p-2"></div>;
                                        const status = getAttendanceStatus(date);
                                        const today = new Date();
                                        today.setHours(0, 0, 0, 0);
                                        const isToday = today.toDateString() === date.toDateString();
                                        const isFuture = date > today;
                                        return (
                                            <button key={date.toISOString()} onClick={() => handleDateClick(date)} disabled={isFuture || !selectedSubject || !selectedPeriod} className={`p-2 border rounded-lg transition-colors ${isToday ? 'border-emerald-500' : 'border-gray-200'} ${isFuture ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : status === 'Present' ? 'bg-green-100 hover:bg-green-200' : status === 'Absent' ? 'bg-red-100 hover:bg-red-200' : 'hover:bg-gray-100'}`}>
                                                <div className="text-sm font-medium">{date.getDate()}</div>
                                                {status === 'Present' && <div className="flex justify-center mt-1"><CheckCircle size={12} className="text-green-600" /></div>}
                                                {status === 'Absent' && <div className="flex justify-center mt-1"><XCircle size={12} className="text-red-600" /></div>}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="px-6 py-4 border-t border-gray-200">
                            <div className="flex items-center justify-center gap-6 text-sm flex-wrap">
                                <div className="flex items-center gap-2"><div className="w-4 h-4 bg-green-100 border border-gray-200 rounded"></div><span className="text-gray-600">Present (✔)</span></div>
                                <div className="flex items-center gap-2"><div className="w-4 h-4 bg-red-100 border border-gray-200 rounded"></div><span className="text-gray-600">Absent (✗)</span></div>
                                <div className="flex items-center gap-2"><div className="w-4 h-4 border border-gray-200 rounded"></div><span className="text-gray-600">Not Marked</span></div>
                                <div className="flex items-center gap-2"><div className="w-4 h-4 bg-gray-100 border border-gray-200 rounded"></div><span className="text-gray-600">Future Date</span></div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Manual Assignment Modal */}
            {showManualAssignmentModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden scale-in-center">
                        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/20 rounded-xl"><FileText className="text-white" size={24} /></div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">Submission Override</h2>
                                    <p className="text-indigo-100 text-xs">For {selectedStudentForAssignment?.name}</p>
                                </div>
                            </div>
                            <button onClick={() => setShowManualAssignmentModal(false)} className="text-white hover:bg-white/10 p-2 rounded-full"><XCircle size={24} /></button>
                        </div>

                        <div className="p-8">
                            {successMessage ? (
                                <div className="py-10 text-center">
                                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircle size={32} className="text-green-600" /></div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">Recording Success!</h3>
                                    <p className="text-gray-500">{successMessage}</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Select Assignment</label>
                                        <select value={manualAssignmentId} onChange={(e) => setManualAssignmentId(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none">
                                            <option value="">Select Assignment</option>
                                            {assignments.map(a => (<option key={a._id} value={a._id}>{a.title} ({a.subject})</option>))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Notes / Feedback</label>
                                        <textarea value={manualNote} onChange={(e) => setManualNote(e.target.value)} placeholder="e.g. Physical copy received..." className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none h-32 resize-none" />
                                    </div>
                                    <div className="flex gap-4 pt-2">
                                        <button onClick={() => setShowManualAssignmentModal(false)} className="flex-1 py-4 font-bold text-gray-700 bg-gray-100 rounded-2xl hover:bg-gray-200 transition-all font-outfit">Cancel</button>
                                        <button onClick={handleSubmitManualAssignment} disabled={manualLoading || !manualAssignmentId} className="flex-[2] py-4 px-8 font-bold text-white bg-indigo-600 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg font-outfit disabled:opacity-50">
                                            {manualLoading ? 'Recording...' : 'Record Submission'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherDashboard;
