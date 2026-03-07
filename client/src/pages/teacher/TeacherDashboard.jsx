import React, { useState, useEffect } from 'react';
import {
    Users, BookOpen, CheckCircle, Clock, TrendingUp,
    Calendar, FileText, Megaphone, Bell, Award, ArrowRight,
    ClipboardList, Send, BarChart2, ChevronLeft, ChevronRight,
    XCircle, User, Target, BarChart3, Layers, LayoutList,
    CreditCard, MessageSquare
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import { useNavigate } from 'react-router-dom';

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

    // Internal marks related states
    const [internalMarks, setInternalMarks] = useState([]);
    const [marksLoading, setMarksLoading] = useState(false);

    useEffect(() => {
        const loadAll = async () => {
            try {
                setLoading(true);
                console.log('User department:', user?.department?._id);
                console.log('User department name:', user?.department?.name);

                const [analyticsRes, asgRes, notifRes, annRes, studentsRes, marksRes] = await Promise.allSettled([
                    ApiService.getTeacherAnalytics(token),
                    ApiService.getTeacherAssignments(token),
                    ApiService.getTeacherNotifications(token),
                    ApiService.get('/hostel/announcements', token),
                    ApiService.get(`/attendance/department-students?department=${user?.department?._id}`, token),
                    ApiService.get(`/marks/teacher/department?department=${user?.department?._id}`, token)
                ]);

                console.log('Students response:', studentsRes);

                if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value?.data);
                if (asgRes.status === 'fulfilled') setAssignments(asgRes.value?.data || []);
                if (notifRes.status === 'fulfilled') setNotifications(notifRes.value?.data || []);
                if (annRes.status === 'fulfilled') setAnnouncements(annRes.value?.data || []);
                if (studentsRes.status === 'fulfilled') {
                    console.log('Students data:', studentsRes.value?.data);
                    setStudents(studentsRes.value?.data || []);
                } else {
                    console.error('Students fetch error:', studentsRes.reason);
                }
                if (marksRes.status === 'fulfilled') setInternalMarks(marksRes.value?.data || []);
            } finally {
                setLoading(false);
            }
        };
        loadAll();
    }, [token, user?.department?._id]);

    const fetchStudentAttendance = async (studentId, month, year) => {
        try {
            setAttendanceLoading(true);
            const response = await ApiService.get(`/attendance/student/${studentId}?month=${month}&year=${year}`, token);
            setAttendance(response.data || {});
        } catch (error) {
            console.error('Failed to fetch attendance:', error);
        } finally {
            setAttendanceLoading(false);
        }
    };

    const handleMarkAttendance = (student) => {
        setSelectedStudent(student);
        setShowAttendanceModal(true);
        const month = currentDate.getMonth() + 1;
        const year = currentDate.getFullYear();
        fetchStudentAttendance(student._id, month, year);
    };

    const handleDateClick = (date) => {
        if (!selectedStudent) return;

        // Only allow marking up to current date
        if (date > new Date()) return;

        const dateKey = date.toISOString().split('T')[0];
        const currentStatus = attendance[dateKey];

        // Toggle attendance status: null -> Present -> Absent -> null
        let newStatus;
        if (currentStatus === 'Present') {
            newStatus = 'Absent';
        } else if (currentStatus === 'Absent') {
            newStatus = null;
        } else {
            newStatus = 'Present';
        }

        setAttendance(prev => ({
            ...prev,
            [dateKey]: newStatus
        }));

        // Save attendance immediately
        saveAttendanceForDate(selectedStudent._id, dateKey, newStatus);
    };

    const saveAttendanceForDate = async (studentId, date, status) => {
        try {
            await ApiService.post('/attendance/mark', {
                student: studentId,
                date,
                status,
                department: user?.department?._id
            }, token);
        } catch (error) {
            console.error('Failed to save attendance:', error);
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
        // Add empty cells for days before month starts
        for (let i = 0; i < startingDayOfWeek; i++) {
            days.push(null);
        }
        // Add all days of month
        for (let i = 1; i <= daysInMonth; i++) {
            days.push(new Date(year, month, i));
        }

        return days;
    };

    const getAttendanceStatus = (date) => {
        const dateKey = date.toISOString().split('T')[0];
        return attendance[dateKey];
    };

    const calculateAttendanceStats = () => {
        const totalDays = Object.keys(attendance).length;
        const presentDays = Object.values(attendance).filter(status => status === 'Present').length;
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
            fetchStudentAttendance(selectedStudent._id, month, year);
        }
    };

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    const pendingGrading = assignments.reduce((sum, a) =>
        sum + (a.submissions?.filter(s => ['Submitted', 'Late'].includes(s.status)).length || 0), 0);
    const totalStudents = analytics?.summary?.totalAttendanceSessions ? '—' : '—';
    const submissionRate = analytics?.summary?.overallSubmissionRate ?? 0;

    const quickActions = [
        { label: 'Upload Notes', icon: BookOpen, path: '/teacher/study-notes', color: 'indigo' },
        { label: 'Syllabus', icon: Layers, path: '/teacher/syllabus', color: 'purple' },
        { label: 'Course Plan', icon: LayoutList, path: '/teacher/course-plan', color: 'emerald' },
        { label: 'New Assignment', icon: FileText, path: '/teacher/assignments', color: 'blue' },
        { label: 'Mark Attendance', icon: ClipboardList, path: '/teacher/attendance', color: 'amber' },
        { label: 'Timetable', icon: Calendar, path: '/teacher/timetable', color: 'rose' },
        { label: 'Internal Marks', icon: Target, path: '/teacher/internal-marks', color: 'violet' },
        { label: 'Due List', icon: CreditCard, path: '/teacher/student-dues', color: 'emerald' },
        { label: 'Feedback', icon: MessageSquare, path: '/teacher/feedback', color: 'indigo' },
        { label: 'Send Notif', icon: Send, path: '/teacher/notifications', color: 'amber' },
    ];

    const colorMap = {
        indigo: 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100',
        purple: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
        emerald: 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100',
        blue: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
        amber: 'bg-amber-50 text-amber-600 hover:bg-amber-100',
        rose: 'bg-rose-50 text-rose-600 hover:bg-rose-100',
        violet: 'bg-violet-50 text-violet-600 hover:bg-violet-100',
    };

    return (
        <div className="space-y-8">
            {/* Welcome Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-purple-700 p-8 text-white shadow-xl">
                <div className="relative z-10">
                    <p className="text-indigo-200 text-sm font-medium mb-1">Faculty Portal</p>
                    <h1 className="text-3xl font-black mb-2">
                        {timeOfDay}, {user?.name?.split(' ')[0] || 'Professor'}! 👋
                    </h1>
                    <p className="text-indigo-100 text-base">
                        You have{' '}
                        <span className="font-bold text-white">{pendingGrading} submissions</span>
                        {' '}to grade and{' '}
                        <span className="font-bold text-white">{assignments.length}</span>
                        {' '}active assignments.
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
                <StatCard icon={FileText} label="Active Assignments" value={assignments.length}
                    change="Manage & track" color="indigo" />
                <StatCard icon={TrendingUp} label="Avg Submission Rate" value={`${submissionRate}%`}
                    change="Across all assignments" color="purple" />
                <StatCard icon={BookOpen} label="Assigned Subjects" value={user?.subjects?.length || 0}
                    change="Your department workload" color="amber" />
                <StatCard icon={Bell} label="Notifications Sent" value={notifications.length}
                    change="To your students" color="emerald" />
            </div>

            {/* Assigned Subjects Section */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="font-bold text-gray-900 flex items-center gap-2">
                        <BookOpen size={18} className="text-primary-600" />
                        My Assigned Subjects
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
                                        <Clock size={12} />
                                        Sem {typeof subject === 'object' ? subject.semester : 'N/A'}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Target size={12} />
                                        {typeof subject === 'object' ? subject.year : 'N/A'} Year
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

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-base font-bold text-gray-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    {quickActions.map(action => {
                        const Icon = action.icon;
                        return (
                            <button key={action.path} onClick={() => navigate(action.path)}
                                className={`${colorMap[action.color]} p-4 rounded-xl text-center transition-all group hover:scale-105 active:scale-95`}>
                                <Icon className="w-6 h-6 mx-auto mb-2 transition-transform group-hover:scale-110" />
                                <p className="text-xs font-semibold leading-tight">{action.label}</p>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Attendance Section */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="font-bold text-gray-900 flex items-center gap-2">
                        <ClipboardList size={18} className="text-emerald-600" />
                        Mark Attendance - {user?.department?.name || 'Your Department'}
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
                                        <span className="text-emerald-600 font-semibold text-sm">
                                            {student.name?.charAt(0)?.toUpperCase()}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">{student.name}</p>
                                        <p className="text-sm text-gray-500">{student.rollNumber} • {student.email}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleMarkAttendance(student)}
                                    className="flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium"
                                >
                                    <Calendar size={14} />
                                    Mark Attendance
                                </button>
                            </div>
                        ))}
                        {students.length > 5 && (
                            <div className="text-center pt-2">
                                <button
                                    onClick={() => navigate('/teacher/attendance')}
                                    className="text-emerald-600 hover:text-emerald-800 text-sm font-medium"
                                >
                                    View all {students.length} students →
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Internal Marks Section */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="font-bold text-gray-900 flex items-center gap-2">
                        <Target size={18} className="text-blue-600" />
                        Internal Marks - {user?.department?.name || 'Your Department'}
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
                        <p className="text-sm mt-1">Start marking student assessments</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {internalMarks.slice(0, 5).map((mark, index) => {
                            const percentage = mark.maxMarks > 0 ? Math.round((mark.marksObtained / mark.maxMarks) * 100) : 0;
                            return (
                                <div key={index} className="flex items-center justify-between p-4 bg-gray-50/80 rounded-xl hover:bg-blue-50/50 transition-colors border border-transparent hover:border-blue-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <span className="text-blue-600 font-semibold text-sm">
                                                {mark.student?.name?.charAt(0)?.toUpperCase() || 'S'}
                                            </span>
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
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${percentage >= 75 ? 'bg-green-100 text-green-600' :
                                            percentage >= 60 ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'
                                            }`}>
                                            {percentage >= 75 ? 'Excellent' : percentage >= 60 ? 'Good' : 'Needs Improvement'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                        {internalMarks.length > 5 && (
                            <div className="text-center pt-2">
                                <button
                                    onClick={() => navigate('/teacher/internal-marks')}
                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                >
                                    View all {internalMarks.length} marks →
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                                    <div key={a._id} onClick={() => navigate('/teacher/assignments')}
                                        className="flex items-center justify-between p-4 bg-gray-50/80 rounded-xl hover:bg-indigo-50/50 transition-colors cursor-pointer border border-transparent hover:border-indigo-100">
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

                {/* Recent Notifications */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="font-bold text-gray-900 flex items-center gap-2">
                            <Bell size={18} className="text-indigo-600" /> Sent Notifications
                        </h2>
                        <button onClick={() => navigate('/teacher/notifications')} className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                            All
                        </button>
                    </div>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2].map(i => <div key={i} className="h-20 bg-gray-50 rounded-xl animate-pulse" />)}
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="text-center py-10 text-gray-400">
                            <Bell size={36} className="mx-auto mb-2 opacity-30" />
                            <p className="text-sm">No notifications sent</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {notifications.slice(0, 4).map(n => (
                                <div key={n._id} className="p-4 bg-gray-50/80 rounded-xl border border-transparent hover:border-indigo-100">
                                    <p className="font-semibold text-gray-900 text-sm truncate">{n.title}</p>
                                    <p className="text-xs text-gray-500 line-clamp-2 mt-1">{n.message}</p>
                                    <p className="text-xs text-gray-400 mt-2">
                                        {new Date(n.createdAt).toLocaleDateString()} • {n.targetType}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Announcements */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="font-bold text-gray-900 flex items-center gap-2 mb-5">
                    <Megaphone size={18} className="text-orange-500" /> Platform Announcements
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {announcements.length > 0 ? announcements.slice(0, 3).map((ann, i) => (
                        <div key={i} className="p-4 rounded-xl bg-orange-50/50 border border-orange-100">
                            <div className="flex justify-between items-start mb-1">
                                <h4 className="text-sm font-semibold text-gray-800 line-clamp-1">{ann.title}</h4>
                                <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                                    {new Date(ann.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                            <p className="text-xs text-gray-600 line-clamp-2">{ann.message}</p>
                        </div>
                    )) : (
                        <div className="col-span-3 flex flex-col items-center justify-center py-8 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl">
                            <Megaphone size={24} className="mb-2 opacity-30 text-orange-400" />
                            <p className="text-sm">No active announcements</p>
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
                                        <span className="text-emerald-600 font-bold text-lg">
                                            {selectedStudent.name?.charAt(0)?.toUpperCase()}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800">{selectedStudent.name}</h3>
                                        <p className="text-sm text-gray-500">Roll No: {selectedStudent.rollNumber}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowAttendanceModal(false)}
                                    className="p-2 hover:bg-gray-100 rounded-lg"
                                >
                                    <XCircle size={20} className="text-gray-500" />
                                </button>
                            </div>
                        </div>

                        {/* Calendar Navigation */}
                        <div className="p-4 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <button
                                    onClick={() => navigateMonth('prev')}
                                    className="p-2 hover:bg-gray-100 rounded"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <h4 className="text-lg font-semibold text-gray-800">
                                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                                </h4>
                                <button
                                    onClick={() => navigateMonth('next')}
                                    className="p-2 hover:bg-gray-100 rounded"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Attendance Stats */}
                        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
                            <div className="flex items-center justify-center gap-6 text-sm">
                                {(() => {
                                    const stats = calculateAttendanceStats();
                                    return (
                                        <>
                                            <span className="text-gray-500">Present: </span>
                                            <span className="font-semibold text-green-600">{stats.presentDays}</span>
                                            <span className="text-gray-500 mx-2">|</span>
                                            <span className="text-gray-500">Absent: </span>
                                            <span className="font-semibold text-red-600">{stats.absentDays}</span>
                                            <span className="text-gray-500 mx-2">|</span>
                                            <span className="text-gray-500">Total: </span>
                                            <span className="font-semibold">{stats.totalDays}</span>
                                            <span className="text-gray-500 mx-2">|</span>
                                            <span className="text-gray-500">Percentage: </span>
                                            <span className="font-semibold">{stats.percentage}%</span>
                                        </>
                                    );
                                })()}
                            </div>
                        </div>

                        {/* Calendar Grid */}
                        <div className="p-6">
                            {attendanceLoading ? (
                                <div className="flex justify-center py-8">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-7 gap-1">
                                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                        <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                                            {day}
                                        </div>
                                    ))}
                                    {getDaysInMonth(currentDate).map((date, index) => {
                                        if (!date) {
                                            return <div key={`empty-${index}`} className="p-2"></div>;
                                        }

                                        const status = getAttendanceStatus(date);
                                        const isToday = new Date().toDateString() === date.toDateString();
                                        const isFuture = date > new Date();

                                        return (
                                            <button
                                                key={date.toISOString()}
                                                onClick={() => handleDateClick(date)}
                                                disabled={isFuture}
                                                className={`p-2 border rounded-lg transition-colors ${isToday ? 'border-emerald-500' : 'border-gray-200'
                                                    } ${isFuture
                                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                        : status === 'Present'
                                                            ? 'bg-green-100 hover:bg-green-200'
                                                            : status === 'Absent'
                                                                ? 'bg-red-100 hover:bg-red-200'
                                                                : 'hover:bg-gray-100'
                                                    }`}
                                            >
                                                <div className="text-sm font-medium">
                                                    {date.getDate()}
                                                </div>
                                                {status === 'Present' && (
                                                    <div className="flex justify-center mt-1">
                                                        <CheckCircle size={12} className="text-green-600" />
                                                    </div>
                                                )}
                                                {status === 'Absent' && (
                                                    <div className="flex justify-center mt-1">
                                                        <XCircle size={12} className="text-red-600" />
                                                    </div>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Legend */}
                        <div className="px-6 py-4 border-t border-gray-200">
                            <div className="flex items-center justify-center gap-6 text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-green-100 border border-gray-200 rounded"></div>
                                    <span className="text-gray-600">Present (✔)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-red-100 border border-gray-200 rounded"></div>
                                    <span className="text-gray-600">Absent (✗)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border border-gray-200 rounded"></div>
                                    <span className="text-gray-600">Not Marked</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-gray-100 border border-gray-200 rounded"></div>
                                    <span className="text-gray-600">Future Date</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherDashboard;
