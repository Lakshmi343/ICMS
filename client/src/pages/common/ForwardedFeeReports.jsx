import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import { Download, Users, Send, FileText, CheckCircle, Search, Eye, X } from 'lucide-react';
import * as XLSX from 'xlsx';

const ForwardedFeeReports = () => {
    const { token, user } = useAuth();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReport, setSelectedReport] = useState(null);
    const [message, setMessage] = useState('');

    const fetchReports = async () => {
        try {
            setLoading(true);
            const res = await ApiService.get('/fee/reports', token);
            setReports(res.reports || []);
        } catch (error) {
            console.error('Error fetching fee reports:', error);
            setMessage('Failed to fetch reports');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchReports();
    }, [token]);

    const handleForwardToTeachers = async (reportId) => {
        try {
            await ApiService.post('/fee/reports/forward-to-teachers', { reportId }, token);
            setMessage('Report successfully forwarded to teachers!');
            fetchReports();
        } catch (error) {
            alert('Failed to forward report: ' + error.message);
        }
    };

    const handleDownloadExcel = (report) => {
        if (!report.reportData || report.reportData.length === 0) {
            alert('This report contains no data');
            return;
        }
        const worksheet = XLSX.utils.json_to_sheet(report.reportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Fee Data');
        XLSX.writeFile(workbook, `${report.title.replace(/ /g, '_')}.xlsx`);
    };

    const calculateStats = (data) => {
        let paid = 0, unpaid = 0, partial = 0;
        data.forEach(d => {
            const s = (d.status || d.Status || '').toLowerCase();
            if (s === 'paid') paid++;
            else if (s === 'partial') partial++;
            else unpaid++; // Overdue or unpaid
        });
        return { paid, partial, unpaid, total: data.length };
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Shared Fee Reports</h1>
                    <p className="text-slate-500">View and manage categorized student fee lists</p>
                </div>
            </div>

            {message && (
                <div className="p-4 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <CheckCircle size={18} />
                        <span className="font-medium">{message}</span>
                    </div>
                    <button onClick={() => setMessage('')}><X size={18} /></button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    Array(3).fill(0).map((_, i) => (
                        <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm animate-pulse">
                            <div className="h-6 w-3/4 bg-slate-200 rounded mb-4" />
                            <div className="space-y-3">
                                <div className="h-4 w-full bg-slate-100 rounded" />
                                <div className="h-4 w-5/6 bg-slate-100 rounded" />
                                <div className="h-4 w-4/6 bg-slate-100 rounded" />
                            </div>
                        </div>
                    ))
                ) : reports.length === 0 ? (
                    <div className="col-span-full py-16 text-center bg-white rounded-2xl border border-slate-100">
                        <FileText className="mx-auto text-slate-300 mb-4" size={48} />
                        <h3 className="text-lg font-bold text-slate-700">No Reports Available</h3>
                        <p className="text-slate-500 mt-2">There are currently no forwarded fee reports for you.</p>
                    </div>
                ) : (
                    reports.map(report => {
                        const stats = calculateStats(report.reportData || []);
                        return (
                            <div key={report._id} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative group">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-slate-800 mb-1 truncate" title={report.title}>{report.title}</h3>
                                        <p className="text-xs font-semibold text-slate-400 capitalize flex items-center gap-1">
                                            <Users size={12} /> {stats.total} Students
                                        </p>
                                    </div>
                                    <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                                        <FileText size={18} />
                                    </div>
                                </div>
                                
                                <div className="space-y-2 mb-6 text-sm text-slate-600">
                                    <div className="flex justify-between">
                                        <span className="font-medium">Filter Criteria:</span>
                                        <span className="bg-slate-100 px-2 py-0.5 rounded text-xs">
                                            {report.course ? report.course.name : 'All Courses'} | {report.year ? `Year ${report.year}` : 'All Years'} | {report.semester ? `Sem ${report.semester}` : 'All Sems'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-medium">Status Breakdown:</span>
                                        <div className="flex gap-2 text-xs font-bold">
                                            <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">{stats.paid} Paid</span>
                                            <span className="text-red-500 bg-red-50 px-2 py-0.5 rounded">{stats.unpaid} Unpaid</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between pt-2 border-t border-slate-50 text-xs">
                                        <span className="text-slate-400">Date Shared:</span>
                                        <span className="font-medium">{new Date(report.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    {user.role === 'Admin' || user.role === 'Accounts' ? (
                                        <div className="flex justify-between text-xs">
                                            <span className="text-slate-400">Shared By:</span>
                                            <span className="font-medium">You</span>
                                        </div>
                                    ) : (
                                        <div className="flex justify-between text-xs">
                                            <span className="text-slate-400">Received From:</span>
                                            <span className="font-medium">{report.forwardedByAdmin?.name || 'Admin'}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
                                    <button
                                        onClick={() => setSelectedReport(report)}
                                        className="flex items-center justify-center gap-2 py-2 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-sm font-semibold transition"
                                    >
                                        <Eye size={16} /> View
                                    </button>
                                    <button
                                        onClick={() => handleDownloadExcel(report)}
                                        className="flex items-center justify-center gap-2 py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-sm font-semibold transition"
                                    >
                                        <Download size={16} /> Export
                                    </button>
                                    
                                    {user.role === 'HOD' && (
                                        <button
                                            onClick={() => handleForwardToTeachers(report._id)}
                                            disabled={report.forwardedToTeachers}
                                            className={`col-span-2 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                                                report.forwardedToTeachers 
                                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                                                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                                            }`}
                                        >
                                            {report.forwardedToTeachers ? (
                                                <><CheckCircle size={16} /> Forwarded to Teachers</>
                                            ) : (
                                                <><Send size={16} /> Forward to Teachers</>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* View Modal */}
            {selectedReport && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-4 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">{selectedReport.title}</h2>
                                <p className="text-sm text-slate-500 font-medium mt-1">
                                    Categorized Fee Breakdown ({selectedReport.reportData?.length || 0} Records)
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => handleDownloadExcel(selectedReport)}
                                    className="p-2 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition shadow-sm"
                                    title="Export Excel"
                                >
                                    <Download size={18} />
                                </button>
                                <button
                                    onClick={() => setSelectedReport(null)}
                                    className="p-2 bg-slate-200 text-slate-600 rounded-full hover:bg-slate-300 transition"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-auto p-0">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Student Details</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Academic</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Total Fee</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Balance</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {(selectedReport.reportData || []).map((row, idx) => {
                                        const s = (row.status || row.Status || '').toLowerCase();
                                        const statusColor = s === 'paid' ? 'bg-emerald-50 text-emerald-600' 
                                                          : s === 'partial' ? 'bg-orange-50 text-orange-600' 
                                                          : 'bg-red-50 text-red-600';
                                        
                                        return (
                                            <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-slate-800">{row.studentName || row['Student Name'] || 'Unknown'}</div>
                                                    <div className="text-xs font-medium text-slate-400">{row.studentEmail || row['Student Email'] || 'N/A'}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-semibold text-slate-700">{row.course || row['Course']}</div>
                                                    <div className="text-xs font-medium text-slate-400">Yr {row.year || row['Year']} / Sem {row.semester || row['Semester']}</div>
                                                </td>
                                                <td className="px-6 py-4 text-right font-bold text-slate-600">
                                                    ₹{row.totalAmount || row['Total Amount'] || 0}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <span className={`font-black ${s === 'paid' ? 'text-emerald-500' : 'text-slate-900'}`}>
                                                        ₹{row.balanceAmount || row['Balance amount'] || 0}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${statusColor}`}>
                                                        {row.status || row.Status}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {(!selectedReport.reportData || selectedReport.reportData.length === 0) && (
                                        <tr>
                                            <td colSpan={5} className="py-12 text-center text-slate-400 font-medium">No records found inside this report.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ForwardedFeeReports;
