import React, { useState, useEffect } from 'react';
import {
    CreditCard, Search, DollarSign, Calendar, User,
    Download, Printer, AlertTriangle, CheckCircle,
    XCircle, Filter, ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const StudentDues = () => {
    const { token, user } = useAuth();
    const [dues, setDues] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        course: '',
        year: '',
        semester: '',
        search: ''
    });

    const fetchDues = async () => {
        if (!filters.course || !filters.year || !filters.semester) return;
        try {
            setLoading(true);
            const query = new URLSearchParams({
                department: user.department?._id || user.department,
                course: filters.course,
                year: filters.year,
                semester: filters.semester
            }).toString();
            const res = await ApiService.get(`/teacher/student-due-list?${query}`, token);
            setDues(res.data || []);
        } catch (error) {
            console.error('Error fetching dues:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900">Student Due List</h1>
                    <p className="text-slate-500">View and print students with pending fee payments</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={handlePrint}
                        disabled={dues.length === 0}
                        className="flex items-center gap-2 px-5 py-2.5 bg-white text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 shadow-sm transition-all active:scale-95 disabled:opacity-50"
                    >
                        <Printer size={18} />
                        Print List
                    </button>
                    <button
                        className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all active:scale-95"
                    >
                        <Download size={18} />
                        Export PDF
                    </button>
                </div>
            </div>

            {/* Selection Bar */}
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 no-print">
                <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1 block">Course</label>
                    <select
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none"
                        value={filters.course}
                        onChange={(e) => setFilters({ ...filters, course: e.target.value })}
                    >
                        <option value="">Select Course</option>
                        {user?.department?.courses?.map(c => (
                            <option key={c._id} value={c._id}>{c.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1 block">Year</label>
                    <select
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none"
                        value={filters.year}
                        onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                    >
                        <option value="">Select Year</option>
                        {[1, 2, 3, 4].map(y => <option key={y} value={y}>{y} Year</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1 block">Semester</label>
                    <select
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none"
                        value={filters.semester}
                        onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
                    >
                        <option value="">Select Semester</option>
                        {Array.from({ length: 8 }, (_, i) => `Semester ${i + 1}`).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div className="flex items-end">
                    <button
                        onClick={fetchDues}
                        className="w-full py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-black transition-all"
                    >
                        Search Dues
                    </button>
                </div>
            </div>

            {/* Dues Table */}
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden print:border-0 print:shadow-none">
                <div className="p-6 border-b border-slate-50 flex justify-between items-center no-print">
                    <div className="relative w-full max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Find by name or student ID..."
                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                            value={filters.search}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                        />
                    </div>
                    <div className="hidden md:flex gap-4">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                            <span className="w-3 h-3 bg-red-500 rounded-full"></span> Overdue
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                            <span className="w-3 h-3 bg-orange-500 rounded-full"></span> Partial
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Student</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Student ID</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Due Date</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Balance</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                [1, 2, 3].map(i => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="5" className="px-6 py-6 h-12 bg-slate-50/20" />
                                    </tr>
                                ))
                            ) : dues.length > 0 ? (
                                dues.filter(d =>
                                    !filters.search ||
                                    d.student?.name?.toLowerCase().includes(filters.search.toLowerCase()) ||
                                    d.student?.studentId?.includes(filters.search)
                                ).map((due) => (
                                    <tr key={due._id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm">
                                                    {due.student?.name?.[0]}
                                                </div>
                                                <span className="font-bold text-slate-900">{due.student?.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500 font-medium">#{due.student?.studentId}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-slate-700">{new Date(due.dueDate).toLocaleDateString()}</span>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">{new Date(due.dueDate) < new Date() ? 'PAST DUE' : 'UPCOMING'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="text-lg font-black text-slate-900">₹{due.balanceAmount.toLocaleString()}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${due.paymentStatus === 'overdue' ? 'bg-red-50 text-red-600' :
                                                        due.paymentStatus === 'partial' ? 'bg-orange-50 text-orange-600' :
                                                            'bg-slate-100 text-slate-600'
                                                    }`}>
                                                    {due.paymentStatus}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-20 text-center text-slate-400 font-medium italic">
                                        {filters.course ? 'No pending dues found for this class' : 'Select a class to view dues'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <style jsx>{`
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; }
                    .animate-fadeIn { animation: none !important; }
                }
            `}</style>
        </div>
    );
};

export default StudentDues;
