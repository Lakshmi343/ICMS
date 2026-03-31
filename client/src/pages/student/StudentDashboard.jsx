import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
  BookOpen, Award, TrendingUp, Calendar, Clock, ArrowUpRight,
  CheckCircle, AlertCircle, Activity, DollarSign, FileText,
  Megaphone, Briefcase, ChevronRight, User, Bell, Send,
  Users, Target, BarChart3, MapPin
} from 'lucide-react';
import PendingTasks from '../../components/common/PendingTasks';

const StudentDashboard = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [greeting, setGreeting] = useState('');
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    stats: [],
    upcomingExams: [],
    recentActivity: [],
    announcements: [],
    vacancies: [],
    fees: [],
    assignments: [],
    attendanceData: [],
    internalMarks: [],
    timetable: null
  });

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
    if (token) fetchDashboardData();
  }, [token]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (user?.department?._id || user?.department) params.append('department', user.department._id || user.department);
      if (user?.year) params.append('year', user.year);
      if (user?.semester) {
        const semesterStr = user.semester.toString().includes('Semester') ? user.semester : `Semester ${user.semester}`;
        params.append('semester', semesterStr);
      }
      if (user?.course?._id || user?.course) params.append('course', user.course._id || user.course);

      const filterObj = Object.fromEntries(params.entries());

      const [feesRes, examsRes, notesRes, announcementsRes, vacanciesRes, assignmentsRes, attendanceRes, marksRes, timetableRes] = await Promise.allSettled([
        ApiService.getMyFees(token, filterObj).catch(() => ({ feePayments: [] })),
        ApiService.get(`/exams/student/exams?${params.toString()}`, token).catch(() => ({ data: [] })),
        ApiService.getStudentNotes(token, filterObj).catch(() => ({ notes: [] })),
        ApiService.get('/announcements', token).catch(() => ({ data: [] })),
        ApiService.get('/vacancies?isActive=true', token).catch(() => ({ data: [] })),
        ApiService.getStudentAssignments(token).catch(() => ({ data: [] })),
        ApiService.get(`/attendance/student/${user._id}?year=${new Date().getFullYear()}`, token).catch(() => ({ data: [] })),
        ApiService.get(`/marks/student/${user._id}`, token).catch(() => ({ data: [] })),
        ApiService.getStudentTimetable(token, filterObj).catch(() => ({ data: null }))
      ]);

      const fees = feesRes.status === 'fulfilled' ? feesRes.value?.feePayments || [] : [];
      const exams = examsRes.status === 'fulfilled' ? examsRes.value?.data || [] : [];
      const notes = notesRes.status === 'fulfilled' ? notesRes.value?.notes || [] : [];
      const announcements = announcementsRes.status === 'fulfilled' ? announcementsRes.value?.data || [] : [];
      const vacancies = vacanciesRes.status === 'fulfilled' ? vacanciesRes.value?.data || [] : [];
      const assignments = assignmentsRes.status === 'fulfilled' ? assignmentsRes.value?.data || [] : [];
      const attendanceData = attendanceRes.status === 'fulfilled' ? attendanceRes.value?.data || [] : [];
      const attendanceStats = attendanceRes.status === 'fulfilled' ? attendanceRes.value?.stats || { overall: { percentage: 0 }, monthly: { percentage: 0 } } : { overall: { percentage: 0 }, monthly: { percentage: 0 } };
      const internalMarks = marksRes.status === 'fulfilled' ? marksRes.value?.data || [] : [];
      const timetable = timetableRes.status === 'fulfilled' ? timetableRes.value?.data || null : null;

      const pendingAssignments = assignments.filter(a => !a.mySubmission || a.mySubmission.status === 'Pending');
      const overdueAssignments = pendingAssignments.filter(a => new Date(a.dueDate) < new Date());

      const pendingFees = fees.filter(f => f.paymentStatus === 'unpaid' || f.paymentStatus === 'overdue' || f.paymentStatus === 'partial').length;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const upcomingExams = exams.filter(e => new Date(e.examDate) >= today).sort((a, b) => new Date(a.examDate) - new Date(b.examDate));

      // Use backend-calculated overall attendance percentage
      const overallAttendance = attendanceStats.overall?.percentage || 0;

      // Calculate total internal marks
      const totalInternalMarks = internalMarks.reduce((sum, mark) => sum + (mark.marksObtained || 0), 0);
      const maxInternalMarks = internalMarks.reduce((sum, mark) => sum + (mark.maxMarks || 0), 0);

      const stats = [
        {
          label: 'Attendance',
          value: `${overallAttendance}%`,
          change: 'This month',
          icon: Users,
          colorCode: overallAttendance >= 75 ? 'emerald' : overallAttendance >= 60 ? 'amber' : 'red',
          onClick: () => navigate('/student/attendance')
        },
        {
          label: 'Internal Marks',
          value: `${totalInternalMarks}/${maxInternalMarks}`,
          change: maxInternalMarks > 0 ? `${Math.round((totalInternalMarks / maxInternalMarks) * 100)}%` : 'N/A',
          icon: Target,
          colorCode: 'blue',
          onClick: () => navigate('/student/internal-marks')
        },
        {
          label: 'Fee Status',
          value: pendingFees > 0 ? `${pendingFees} Due` : 'All Clear',
          change: pendingFees > 0 ? 'Pay Now' : '✓ Paid',
          icon: DollarSign,
          colorCode: pendingFees > 0 ? 'red' : 'emerald',
          onClick: () => navigate('/student/fee-management')
        },
        {
          label: 'Upcoming Exams',
          value: upcomingExams.length.toString(),
          change: upcomingExams.length > 0 ? `Next: ${new Date(upcomingExams[0].examDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : 'None scheduled',
          icon: Calendar,
          colorCode: 'purple',
          onClick: () => navigate('/student/academic-records')
        },
      ];

      // Add amber to colorMap
      const amber = { card: 'bg-amber-50/80', icon: 'bg-amber-100 text-amber-600', badge: 'bg-amber-100 text-amber-700', num: 'text-amber-700' };

      // Recent Activity from real data
      let activity = [];
      notes.slice(0, 3).forEach(n => {
        activity.push({ title: `New Note: ${n.title}`, time: new Date(n.createdAt).toLocaleDateString(), status: 'info', date: new Date(n.createdAt) });
      });
      fees.forEach(f => {
        if (f.payments?.length > 0) {
          const last = f.payments[f.payments.length - 1];
          activity.push({ title: `Fee Paid: ₹${last.amount?.toLocaleString('en-IN')}`, time: new Date(last.paymentDate).toLocaleDateString(), status: 'success', date: new Date(last.paymentDate) });
        }
      });
      activity = activity.sort((a, b) => b.date - a.date).slice(0, 5);

      setDashboardData({
        stats, upcomingExams: upcomingExams.slice(0, 4),
        recentActivity: activity,
        announcements: announcements.slice(0, 4),
        vacancies: vacancies.slice(0, 3),
        fees,
        assignments: assignments.slice(0, 5),
        attendanceData,
        attendanceStats,
        internalMarks,
        timetable
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const todaySchedule = useMemo(() => {
    if (!dashboardData.timetable?.schedule) return [];
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayDay = days[new Date().getDay()];
    return dashboardData.timetable.schedule
      .filter(slot => slot.day === todayDay && slot.subject)
      .sort((a, b) => a.period - b.period);
  }, [dashboardData.timetable]);

  const colorMap = {
    blue: { card: 'bg-blue-50/80', icon: 'bg-blue-100 text-blue-600', badge: 'bg-blue-100 text-blue-700', num: 'text-blue-700' },
    red: { card: 'bg-rose-50/80', icon: 'bg-rose-100 text-rose-600', badge: 'bg-rose-100 text-rose-700', num: 'text-rose-700' },
    emerald: { card: 'bg-emerald-50/80', icon: 'bg-emerald-100 text-emerald-600', badge: 'bg-emerald-100 text-emerald-700', num: 'text-emerald-700' },
    purple: { card: 'bg-purple-50/80', icon: 'bg-purple-100 text-purple-600', badge: 'bg-purple-100 text-purple-700', num: 'text-purple-700' },
    indigo: { card: 'bg-indigo-50/80', icon: 'bg-indigo-100 text-indigo-600', badge: 'bg-indigo-100 text-indigo-700', num: 'text-indigo-700' },
    amber: { card: 'bg-amber-50/80', icon: 'bg-amber-100 text-amber-600', badge: 'bg-amber-100 text-amber-700', num: 'text-amber-700' },
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-4">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
      <p className="text-gray-500 font-semibold">Loading your dashboard...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">

      {/* ── Hero Banner ─────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-indigo-700 to-violet-800 p-10 text-white shadow-2xl shadow-indigo-900/30">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/10 rounded-full blur-3xl translate-x-1/3 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-400/20 rounded-full blur-3xl -translate-x-1/4 translate-y-1/4"></div>
        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
          <div>
            <p className="text-indigo-200 font-semibold mb-2 tracking-wide uppercase text-sm">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
            <h1 className="text-4xl font-extrabold tracking-tight mb-3">{greeting}, {user?.name?.split(' ')[0] || 'Student'}! 👋</h1>
            <p className="text-blue-200 text-lg font-medium max-w-lg">Here's what's happening with your studies today.</p>
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              {user?.department?.name && <span className="bg-white/10 backdrop-blur px-3 py-1.5 rounded-xl font-semibold border border-white/20">{user.department.name}</span>}
              {user?.year && <span className="bg-white/10 backdrop-blur px-3 py-1.5 rounded-xl font-semibold border border-white/20">Year {user.year}</span>}
              {user?.semester && <span className="bg-white/10 backdrop-blur px-3 py-1.5 rounded-xl font-semibold border border-white/20">Sem {user.semester?.toString().replace('Semester ', '')}</span>}
              {user?.course?.name && <span className="bg-white/10 backdrop-blur px-3 py-1.5 rounded-xl font-semibold border border-white/20">{user.course.name}</span>}
            </div>
          </div>
          <div className="flex gap-3 shrink-0 flex-wrap">
            <button onClick={() => navigate('/student/profile')} className="flex items-center gap-2 bg-white text-blue-700 font-bold px-6 py-3 rounded-xl hover:bg-blue-50 transition-all shadow-lg hover:-translate-y-0.5">
              <User className="w-5 h-5" /> View Profile
            </button>
            <button onClick={() => navigate('/student/leave-communication')} className="flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 text-white font-bold px-6 py-3 rounded-xl hover:bg-white/20 transition-all">
              <FileText className="w-5 h-5" /> Apply Leave
            </button>
          </div>
        </div>
      </div>

      {/* ── Stats Grid ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {dashboardData.stats.map((stat, i) => {
          const c = colorMap[stat.colorCode];
          return (
            <button key={i} onClick={stat.onClick} className={`text-left rounded-3xl p-7 border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden relative group ${c.card}`}>
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
                <stat.icon className="w-24 h-24" />
              </div>
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-5 ${c.icon}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{stat.label}</p>
              <p className={`text-4xl font-extrabold ${c.num}`}>{stat.value}</p>
              <div className={`mt-3 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${c.badge}`}>
                {stat.change} <ChevronRight className="w-3 h-3" />
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Attendance & Internal Marks ─────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Attendance Section */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-7 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
                <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <Users className="w-4 h-4 text-emerald-600" />
                </div>
                Attendance Details
              </h2>
              <p className="text-slate-500 text-sm mt-1">Your monthly attendance overview</p>
            </div>
            <button onClick={() => navigate('/student/attendance')} className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {dashboardData.attendanceData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Users className="w-12 h-12 mb-3 opacity-30" />
              <p className="font-semibold">No attendance data available</p>
              <p className="text-sm mt-1">Your attendance will appear here once marked</p>
            </div>
          ) : (
            <div className="p-6">
              {/* Monthly Attendance Summary */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                {(() => {
                  const currentMonth = new Date().getMonth();
                  const currentYear = new Date().getFullYear();
                  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

                  // Get last 6 months data
                  const monthlyData = [];
                  for (let i = 5; i >= 0; i--) {
                    const monthIndex = (currentMonth - i + 12) % 12;
                    const year = monthIndex > currentMonth ? currentYear - 1 : currentYear;
                    const monthAttendance = dashboardData.attendanceData.filter(a => {
                      const date = new Date(a.date);
                      return date.getMonth() === monthIndex && date.getFullYear() === year;
                    });

                    const totalDays = monthAttendance.length;
                    const presentDays = monthAttendance.filter(a => a.status === 'Present' || a.status === 'Late').length;
                    const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

                    monthlyData.push({
                      month: monthNames[monthIndex],
                      percentage,
                      presentDays,
                      totalDays
                    });
                  }

                  return monthlyData.slice(0, 4).map((data, index) => (
                    <div key={index} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-slate-700">{data.month}</span>
                        <span className={`text-lg font-bold ${data.percentage >= 75 ? 'text-emerald-600' :
                          data.percentage >= 60 ? 'text-amber-600' : 'text-red-600'
                          }`}>
                          {data.percentage}%
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        {data.presentDays}/{data.totalDays} days present
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                        <div
                          className={`h-1.5 rounded-full ${data.percentage >= 75 ? 'bg-emerald-500' :
                            data.percentage >= 60 ? 'bg-amber-500' : 'bg-red-500'
                            }`}
                          style={{ width: `${data.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ));
                })()}
              </div>

              {/* Overall Stats */}
              <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-emerald-800">Overall Attendance</p>
                    <p className="text-xs text-emerald-600 mt-1">This academic year</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-emerald-700">
                      {dashboardData.attendanceStats?.overall?.percentage || 0}%
                    </p>
                    <p className="text-xs text-emerald-600">
                      {dashboardData.attendanceStats?.overall?.present || 0} of {dashboardData.attendanceStats?.overall?.total || 0} sessions
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Internal Marks Section */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-7 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
                <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Target className="w-4 h-4 text-blue-600" />
                </div>
                Internal Marks
              </h2>
              <p className="text-slate-500 text-sm mt-1">Subject-wise internal assessment</p>
            </div>
            <button onClick={() => navigate('/student/internal-marks')} className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {dashboardData.internalMarks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Target className="w-12 h-12 mb-3 opacity-30" />
              <p className="font-semibold">No internal marks available</p>
              <p className="text-sm mt-1">Your marks will appear here once posted</p>
            </div>
          ) : (
            <div className="p-6">
              {/* Total Marks Summary */}
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-800">Total Internal Marks</p>
                    <p className="text-xs text-blue-600 mt-1">Across all subjects</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-700">
                      {dashboardData.internalMarks.reduce((sum, mark) => sum + (mark.marksObtained || 0), 0)}/
                      {dashboardData.internalMarks.reduce((sum, mark) => sum + (mark.maxMarks || 0), 0)}
                    </p>
                    <p className="text-xs text-blue-600">
                      {Math.round((dashboardData.internalMarks.reduce((sum, mark) => sum + (mark.marksObtained || 0), 0) /
                        dashboardData.internalMarks.reduce((sum, mark) => sum + (mark.maxMarks || 0), 0)) * 100)}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Subject-wise Marks */}
              <div className="space-y-3">
                {dashboardData.internalMarks.slice(0, 4).map((mark, index) => {
                  const percentage = mark.maxMarks > 0 ? Math.round((mark.marksObtained / mark.maxMarks) * 100) : 0;
                  return (
                    <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900 text-sm">{mark.subject || mark.examType}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {mark.examType || 'Internal Assessment'} • {new Date(mark.createdAt || mark.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-700">{mark.marksObtained}/{mark.maxMarks}</p>
                        <p className={`text-xs font-medium ${percentage >= 75 ? 'text-emerald-600' :
                          percentage >= 60 ? 'text-amber-600' : 'text-red-600'
                          }`}>
                          {percentage}%
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {dashboardData.internalMarks.length > 4 && (
                <div className="text-center mt-4">
                  <button
                    onClick={() => navigate('/student/internal-marks')}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View all {dashboardData.internalMarks.length} subjects →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Today's Schedule ──────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-7 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
              <div className="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center">
                <Clock className="w-4 h-4 text-indigo-600" />
              </div>
              Today's Schedule
            </h2>
            <p className="text-slate-500 text-sm mt-1">Your classes for {new Date().toLocaleDateString('en-US', { weekday: 'long' })}</p>
          </div>
        </div>
        
        {!dashboardData.timetable ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <Calendar className="w-12 h-12 mb-3 opacity-30" />
            <p className="font-semibold text-center">No timetable published for your class yet.</p>
          </div>
        ) : todaySchedule.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <Calendar className="w-12 h-12 mb-3 opacity-30" />
            <p className="font-semibold text-center">No classes scheduled for today.</p>
            <p className="text-sm mt-1">Enjoy your day off!</p>
          </div>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {todaySchedule.map((slot, index) => (
                <div key={index} className="bg-slate-50 rounded-2xl p-4 border border-slate-100 hover:border-indigo-300 hover:shadow-md transition-all group">
                  <div className="flex justify-between items-start mb-3">
                    <span className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-xs font-black text-slate-700 shadow-sm border border-slate-100">
                      {slot.period}
                    </span>
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">
                      {slot.startTime}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1 truncate group-hover:text-indigo-600 transition-colors">
                    {slot.subject?.name || 'Subject'}
                  </h4>
                  <div className="space-y-1">
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <User className="w-3 h-3" /> {slot.teacher?.name || 'Faculty'}
                    </p>
                    {slot.room && (
                      <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                        <MapPin className="w-3 h-3" /> Room {slot.room}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Main Content Grid ───────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Upcoming Exams ──────────────────────────────── */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-7 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
                <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-blue-600" />
                </div>
                Upcoming Exams
              </h2>
              <p className="text-slate-500 text-sm mt-1">Your next scheduled assessments</p>
            </div>
            <button onClick={() => navigate('/student/academic-records')} className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          {dashboardData.upcomingExams.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Calendar className="w-12 h-12 mb-3 opacity-30" />
              <p className="font-semibold">No upcoming exams scheduled</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {dashboardData.upcomingExams.map((exam, i) => {
                const daysLeft = Math.ceil((new Date(exam.examDate) - new Date()) / (1000 * 60 * 60 * 24));
                const urgency = daysLeft <= 3 ? 'rose' : daysLeft <= 7 ? 'amber' : 'blue';
                return (
                  <div key={exam._id || i} className="flex items-center gap-5 p-5 hover:bg-slate-50 transition-colors">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-base shrink-0 ${urgency === 'rose' ? 'bg-rose-100 text-rose-700' : urgency === 'amber' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                      {daysLeft === 0 ? '!' : daysLeft}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-900 truncate">{exam.title}</h4>
                      <p className="text-sm text-slate-500 mt-0.5">{exam.course?.name || ''} {exam.venue ? `• ${exam.venue}` : ''}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-slate-700 text-sm">{new Date(exam.examDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{exam.startTime || ''}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Announcements ───────────────────────────────── */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-7 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
              <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center">
                <Megaphone className="w-4 h-4 text-orange-600" />
              </div>
              Announcements
            </h2>
            {dashboardData.announcements.length > 0 && (
              <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2.5 py-1.5 rounded-xl">{dashboardData.announcements.length} new</span>
            )}
          </div>
          {dashboardData.announcements.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <Bell className="w-10 h-10 mb-3 opacity-30" />
              <p className="font-semibold text-sm text-center">No active announcements</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {dashboardData.announcements.map((ann, i) => (
                <div key={i} className="p-5 hover:bg-orange-50/50 transition-colors">
                  <div className="flex justify-between items-start gap-3 mb-1.5">
                    <h4 className="font-bold text-slate-900 text-sm leading-snug line-clamp-1">{ann.title}</h4>
                    <span className="text-xs text-slate-400 whitespace-nowrap font-medium shrink-0">{new Date(ann.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{ann.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom Row ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* HOD Tasks */}
        <div className="lg:col-span-1">
          <PendingTasks isStudent={true} />
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-7 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
              <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center">
                <Activity className="w-4 h-4 text-blue-600" />
              </div>
              Recent Activity
            </h2>
          </div>
          {dashboardData.recentActivity.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <Activity className="w-10 h-10 mb-3 opacity-30" />
              <p className="font-semibold text-sm">No recent activity yet</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {dashboardData.recentActivity.map((act, i) => (
                <div key={i} className="flex items-center gap-4 p-5 hover:bg-slate-50 transition-colors">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${act.status === 'success' ? 'bg-emerald-100 text-emerald-600' : act.status === 'warning' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
                    {act.status === 'success' ? <CheckCircle className="w-5 h-5" /> : act.status === 'warning' ? <AlertCircle className="w-5 h-5" /> : <Activity className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 text-sm truncate">{act.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Assignments Widget */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-7 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
              <div className="w-8 h-8 bg-indigo-100 rounded-xl flex items-center justify-center">
                <FileText className="w-4 h-4 text-indigo-600" />
              </div>
              My Assignments
            </h2>
            <button onClick={() => navigate('/student/assignments')} className="text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          {dashboardData.assignments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <FileText className="w-12 h-12 mb-3 opacity-30" />
              <p className="font-semibold">No assignments yet</p>
              <p className="text-sm mt-1">Your teachers haven't posted any assignments</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {dashboardData.assignments.map((a, i) => {
                const my = a.mySubmission;
                const status = my?.status || 'Pending';
                const isOverdue = new Date(a.dueDate) < new Date() && status === 'Pending';
                const daysLeft = Math.ceil((new Date(a.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
                const statusColors = {
                  Pending: 'bg-gray-100 text-gray-600',
                  Submitted: 'bg-blue-100 text-blue-700',
                  Late: 'bg-amber-100 text-amber-700',
                  Graded: 'bg-emerald-100 text-emerald-700',
                };
                return (
                  <div key={a._id || i} onClick={() => navigate('/student/assignments')}
                    className={`flex items-center gap-4 p-5 hover:bg-slate-50 transition-colors cursor-pointer group ${isOverdue ? 'bg-red-50/30' : ''}`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 font-black text-base ${isOverdue ? 'bg-red-100 text-red-700' : status === 'Graded' ? 'bg-emerald-100 text-emerald-700' : status === 'Submitted' ? 'bg-blue-100 text-blue-700' : 'bg-indigo-100 text-indigo-700'}`}>
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-slate-900 truncate text-sm">{a.title}</h4>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${statusColors[status] || statusColors.Pending}`}>{status}</span>
                        {isOverdue && <span className="text-xs font-bold text-red-600">⚠ Overdue</span>}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{a.subject} • by {a.createdBy?.name}</p>
                      {my?.status === 'Graded' && my.marksObtained != null && (
                        <p className="text-xs font-bold text-emerald-600 mt-0.5">Score: {my.marksObtained}/{a.maxMarks} ({Math.round((my.marksObtained / a.maxMarks) * 100)}%)</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-slate-500 font-medium">{new Date(a.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                      {daysLeft >= 0 && status === 'Pending' && (
                        <p className={`text-xs font-bold mt-0.5 ${daysLeft <= 2 ? 'text-red-500' : daysLeft <= 5 ? 'text-amber-500' : 'text-slate-400'}`}>{daysLeft === 0 ? 'Today' : `${daysLeft}d left`}</p>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-400" />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
