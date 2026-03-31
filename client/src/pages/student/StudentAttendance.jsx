import React, { useState, useEffect } from 'react';
import {
    Calendar, Users, TrendingUp, ChevronLeft, ChevronRight,
    CheckCircle, XCircle, AlertCircle, Clock, BookOpen,
    LayoutGrid, List as ListIcon, History, Filter
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const StudentAttendance = () => {
    const { user, token } = useAuth();
    const [attendanceHistory, setAttendanceHistory] = useState([]);
    const [stats, setStats] = useState({ monthly: {}, overall: {} });
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    useEffect(() => {
        fetchAttendanceData();
    }, [selectedYear, selectedMonth]);

    const fetchAttendanceData = async () => {
        try {
            setLoading(true);
            const response = await ApiService.get(`/attendance/student/${user._id}?year=${selectedYear}&month=${selectedMonth + 1}`, token);
            if (response.success) {
                setAttendanceHistory(response.data || []);
                setStats(response.stats || { monthly: {}, overall: {} });
            }
        } catch (error) {
            console.error('Failed to fetch attendance data:', error);
        } finally {
            setLoading(false);
        }
    };

    const navigateMonth = (direction) => {
        if (direction === 'prev') {
            if (selectedMonth === 0) {
                setSelectedMonth(11);
                setSelectedYear(prev => prev - 1);
            } else {
                setSelectedMonth(prev => prev - 1);
            }
        } else {
            if (selectedMonth === 11) {
                setSelectedMonth(0);
                setSelectedYear(prev => prev + 1);
            } else {
                setSelectedMonth(prev => prev + 1);
            }
        }
    };

    const getDaysInMonth = () => {
        const firstDay = new Date(selectedYear, selectedMonth, 1);
        const lastDay = new Date(selectedYear, selectedMonth + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startDay = firstDay.getDay();

        const days = [];
        for (let i = 0; i < startDay; i++) days.push(null);
        for (let i = 1; i <= daysInMonth; i++) days.push(new Date(selectedYear, selectedMonth, i));
        return days;
    };

    if (loading && attendanceHistory.length === 0) {
        return (
            <div className="flex flex-col justify-center items-center min-h-[60vh] space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-100 border-t-primary-600"></div>
                <p className="text-slate-400 font-bold animate-pulse uppercase tracking-widest text-xs">Analyzing Records...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-fadeIn">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Attendance Ledger</h1>
                    <p className="text-slate-500 font-medium mt-1">Detailed tracking of your academic presence</p>
                </div>
                <div className="flex items-center gap-3 bg-white p-2 rounded-[24px] shadow-sm border border-slate-100">
                    <button
                        onClick={() => setViewMode('list')}
                        className={`p-3 rounded-2xl transition-all ${viewMode === 'list' ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' : 'text-slate-400 hover:bg-slate-50'}`}
                    >
                        <ListIcon size={20} />
                    </button>
                    <button
                        onClick={() => setViewMode('calendar')}
                        className={`p-3 rounded-2xl transition-all ${viewMode === 'calendar' ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' : 'text-slate-400 hover:bg-slate-50'}`}
                    >
                        <LayoutGrid size={20} />
                    </button>
                    <div className="h-8 w-px bg-slate-100 mx-2" />
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        className="px-4 py-2 bg-slate-50 border-none rounded-xl font-bold text-slate-700 outline-none"
                    >
                        {[selectedYear - 1, selectedYear, selectedYear + 1].map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform">
                        <TrendingUp size={120} />
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Overall Standing</p>
                    <div className="flex items-end gap-2">
                        <h2 className="text-5xl font-black text-slate-900">{stats.overall?.percentage || 0}%</h2>
                        <span className={`text-sm font-bold mb-1.5 ${stats.overall?.percentage >= 75 ? 'text-emerald-500' : 'text-amber-500'}`}>
                            {stats.overall?.percentage >= 75 ? 'Normal' : 'Warning'}
                        </span>
                    </div>
                    <div className="mt-6 w-full h-2 bg-slate-50 rounded-full overflow-hidden">
                        <div
                            className={`h-full transition-all duration-1000 ${stats.overall?.percentage >= 75 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                            style={{ width: `${stats.overall?.percentage || 0}%` }}
                        />
                    </div>
                </div>

                <div className="bg-slate-900 p-8 rounded-[40px] shadow-xl text-white">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Monthly Insight</p>
                    <div className="flex items-baseline gap-2">
                        <h2 className="text-5xl font-black">{stats.monthly?.percentage || 0}%</h2>
                        <p className="text-slate-400 font-bold">{monthNames[selectedMonth]}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-6">
                        <div className="p-4 bg-white/5 rounded-3xl border border-white/10">
                            <p className="text-[9px] font-black text-white/40 uppercase">Attended</p>
                            <p className="text-xl font-black text-emerald-400">{stats.monthly?.present || 0}</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-3xl border border-white/10">
                            <p className="text-[9px] font-black text-white/40 uppercase">Total Periods</p>
                            <p className="text-xl font-black text-primary-400">{stats.monthly?.total || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-primary-600 p-8 rounded-[40px] shadow-xl text-white relative flex flex-col justify-between">
                    <div className="space-y-1">
                        <h3 className="text-xl font-black">Stay Regular!</h3>
                        <p className="text-white/70 text-sm font-medium">Maintain above 75% to stay eligible for final examinations.</p>
                    </div>
                    <button className="w-full py-4 bg-white/20 hover:bg-white/30 rounded-2xl font-black text-sm transition-all">
                        Download Report
                    </button>
                </div>
            </div>

            {/* Main Content View */}
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl overflow-hidden">
                <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigateMonth('prev')} className="p-3 hover:bg-white rounded-2xl border border-transparent hover:border-slate-200 transition-all text-slate-400"><ChevronLeft size={20} /></button>
                        <h3 className="text-2xl font-black text-slate-800 min-w-[240px] text-center">
                            {monthNames[selectedMonth]} {selectedYear}
                        </h3>
                        <button onClick={() => navigateMonth('next')} className="p-3 hover:bg-white rounded-2xl border border-transparent hover:border-slate-200 transition-all text-slate-400"><ChevronRight size={20} /></button>
                    </div>

                    <div className="flex items-center gap-2 px-6 py-2 bg-white rounded-2xl border border-slate-100">
                        <Filter size={14} className="text-slate-400" />
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Filter: All Subjects</span>
                    </div>
                </div>

                {viewMode === 'list' ? (
                    /* LIST VIEW - HISTORY */
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white border-b border-slate-100">
                                    <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date & Period</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Subject Domain</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendanceHistory.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="py-20 text-center">
                                            <div className="flex flex-col items-center opacity-20">
                                                <History size={60} />
                                                <p className="mt-4 font-black">No records found for this period</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    attendanceHistory.map((rec, i) => (
                                        <tr key={i} className="group hover:bg-slate-50/50 transition-colors border-b border-slate-50 last:border-0">
                                            <td className="px-10 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex flex-col items-center justify-center font-black text-xs text-slate-400">
                                                        <span>P</span>
                                                        <span>{rec.period}</span>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-slate-900">{new Date(rec.date).toLocaleDateString('default', { day: 'numeric', month: 'short' })}</p>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase">{new Date(rec.date).toLocaleDateString('default', { weekday: 'long' })}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-primary-50 text-primary-600 rounded-lg"><BookOpen size={16} /></div>
                                                    <p className="text-sm font-bold text-slate-700">{rec.subject}</p>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6 text-center">
                                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${rec.status === 'Present' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
                                                    }`}>
                                                    {rec.status}
                                                </span>
                                            </td>
                                            <td className="px-10 py-6">
                                                <button className="p-2 text-slate-200 hover:text-slate-900 transition-colors"><AlertCircle size={18} /></button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    /* CALENDAR VIEW */
                    <div className="p-10">
                        <div className="grid grid-cols-7 gap-6 mb-8">
                            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
                                <div key={d} className="text-center text-[10px] font-black text-slate-300 tracking-[0.2em]">{d}</div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 gap-6">
                            {getDaysInMonth().map((date, i) => {
                                if (!date) return <div key={i} />;
                                const dateKey = date.toISOString().split('T')[0];
                                const dayRecords = attendanceHistory.filter(h => new Date(h.date).toISOString().split('T')[0] === dateKey);
                                const isToday = new Date().toDateString() === date.toDateString();
                                const presentCount = dayRecords.filter(r => r.status === 'Present' || r.status === 'Late').length;
                                const totalCount = dayRecords.length;

                                return (
                                    <div
                                        key={i}
                                        className={`relative h-28 rounded-[32px] border-2 transition-all p-4 ${totalCount > 0 ? (presentCount / totalCount >= 0.75 ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100') : 'bg-slate-50 border-slate-50'
                                            } ${isToday ? 'border-primary-500 bg-white ring-4 ring-primary-50' : ''}`}
                                    >
                                        <span className={`text-xl font-black ${totalCount > 0 ? 'text-slate-800' : 'text-slate-300'}`}>{date.getDate()}</span>
                                        {totalCount > 0 && (
                                            <div className="mt-2 space-y-1">
                                                <div className="flex gap-1">
                                                    {[...Array(6)].map((_, pi) => {
                                                        const pRec = dayRecords.find(r => r.period === pi + 1);
                                                        return (
                                                            <div key={pi} className={`w-1.5 h-1.5 rounded-full ${!pRec ? 'bg-slate-200' : (pRec.status === 'Present' || pRec.status === 'Late') ? 'bg-emerald-500' : 'bg-rose-500'
                                                                }`} />
                                                        );
                                                    })}
                                                </div>
                                                <p className="text-[9px] font-black text-slate-400 uppercase">{presentCount}/{totalCount} OK</p>
                                            </div>
                                        )}
                                        {isToday && <div className="absolute top-4 right-6 w-2 h-2 bg-primary-500 rounded-full animate-pulse shadow-lg shadow-primary-200" />}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Global History Legend */}
            <div className="flex flex-wrap items-center justify-center gap-10 py-6 opacity-60">
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Present Status</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Absent recorded</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Period Unmarked</span>
                </div>
            </div>
        </div>
    );
};

export default StudentAttendance;
