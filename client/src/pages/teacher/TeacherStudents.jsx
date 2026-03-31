import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import { Users, Search, BookOpen, Clock, AlertCircle, TrendingUp, XCircle, BarChart, Award, FileText, CheckCircle, Download, Printer } from 'lucide-react';

const TeacherStudents = () => {
    const { user, token } = useAuth();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [directoryFilters, setDirectoryFilters] = useState({
        year: '',
        semester: ''
    });

    // Progress Report states
    const [showReport, setShowReport] = useState(false);
    const [reportData, setReportData] = useState(null);
    const [reportLoading, setReportLoading] = useState(false);

    // Manual assignment submission states
    const [assignments, setAssignments] = useState([]);
    const [showManualAssignmentModal, setShowManualAssignmentModal] = useState(false);
    const [selectedStudentForAssignment, setSelectedStudentForAssignment] = useState(null);
    const [manualNote, setManualNote] = useState('');
    const [manualAssignmentId, setManualAssignmentId] = useState('');
    const [manualLoading, setManualLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        fetchStudents();
    }, [directoryFilters]);

    const fetchStudents = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams();
            if (directoryFilters.year) queryParams.append('year', directoryFilters.year);
            if (directoryFilters.semester) queryParams.append('semester', directoryFilters.semester);

            const [studentsRes, asgRes] = await Promise.allSettled([
                ApiService.get(`/teacher/student-directory-stats?${queryParams.toString()}`, token),
                ApiService.getTeacherAssignments(token)
            ]);

            if (studentsRes.status === 'fulfilled') {
                setStudents(studentsRes.value?.data || []);
            }
            if (asgRes.status === 'fulfilled') {
                setAssignments(asgRes.value?.data || []);
            }
            setError(null);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load student directory data. Please try again.');
        } finally {
            setLoading(false);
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

            // Refetch students to update stats
            fetchStudents();
        } catch (error) {
            console.error('Submission error:', error);
            alert('Failed to record submission: ' + error.message);
        } finally {
            setManualLoading(false);
        }
    };

    const handleViewReport = async (studentId) => {
        try {
            setReportLoading(true);
            setShowReport(true);
            const res = await ApiService.get(`/teacher/progress-report/${studentId}`, token);
            setReportData(res.data);
        } catch (error) {
            console.error('Failed to fetch report:', error);
            alert('Failed to load progress report');
        } finally {
            setReportLoading(false);
        }
    };

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDownloadCSV = () => {
        const headers = ['Name', 'Student ID', 'Email', 'Course', 'Year', 'Assignments Rate', 'Attendance Rate'];
        const csvContent = [
            headers.join(','),
            ...filteredStudents.map(s =>
                `"${s.name}","${s.studentId || ''}","${s.email}","${s.course?.name || ''}","${s.year}","${s.assignments?.submissionRate || 0}%","${s.attendance?.percentage || 0}%"`
            )
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', 'student_directory.csv');
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-96">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-100 border-t-primary-600"></div>
                    <p className="font-bold text-slate-400">Building student directory...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Student Directory</h1>
                    <p className="text-slate-500 font-bold mt-1">Full academic overview for your department</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={handlePrint} className="p-3 bg-white rounded-2xl border border-slate-100 shadow-sm text-slate-500 hover:text-primary-600 hover:border-primary-200 transition-all hover:shadow-md" title="Print Directory">
                        <Printer size={20} />
                    </button>
                    <button onClick={handleDownloadCSV} className="p-3 bg-white rounded-2xl border border-slate-100 shadow-sm text-slate-500 hover:text-primary-600 hover:border-primary-200 transition-all hover:shadow-md" title="Download as CSV">
                        <Download size={20} />
                    </button>
                    <div className="px-5 py-3 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                        <Users className="text-primary-500" size={20} />
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Total Students</p>
                            <p className="text-xl font-black text-slate-900 leading-none mt-1">{students.length}</p>
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="bg-rose-50 border border-rose-100 text-rose-600 p-6 rounded-[30px] flex items-center gap-4 shadow-sm">
                    <AlertCircle className="shrink-0" size={24} />
                    <p className="font-bold">{error}</p>
                </div>
            )}

            <div className="bg-white rounded-[40px] shadow-xl border border-slate-50 overflow-hidden print:shadow-none print:border-none print:rounded-none">
                <div className="p-8 border-b border-slate-50 flex flex-wrap justify-between items-center bg-slate-50/30 gap-4 print:hidden">
                    <div className="relative w-full sm:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Find by name or student ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary-50 placeholder:text-slate-300 transition-all outline-none"
                        />
                    </div>
                    <div className="flex gap-3 w-full sm:w-auto">
                        <select 
                            value={directoryFilters.year}
                            onChange={(e) => setDirectoryFilters({...directoryFilters, year: e.target.value})}
                            className="px-4 py-3.5 bg-white border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary-50 outline-none transition-all cursor-pointer"
                        >
                            <option value="">All Years</option>
                            {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                        </select>
                        <select 
                            value={directoryFilters.semester}
                            onChange={(e) => setDirectoryFilters({...directoryFilters, semester: e.target.value})}
                            className="px-4 py-3.5 bg-white border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary-50 outline-none transition-all cursor-pointer"
                        >
                            <option value="">All Semesters</option>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-50">
                                <th className="px-8 py-6">Student Information</th>
                                <th className="px-8 py-6">Assignments</th>
                                <th className="px-8 py-6">Attendance</th>
                                <th className="px-8 py-6">Academic Status</th>
                                <th className="px-8 py-6 text-right print:hidden">Performance</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredStudents.length > 0 ? (
                                filteredStudents.map((student) => (
                                    <tr key={student._id} className="group hover:bg-slate-50/50 transition-all">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-[18px] bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-primary-200 group-hover:scale-105 transition-transform">
                                                    {student.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <h4 className="font-black text-slate-900 group-hover:text-primary-600 transition-colors">{student.name}</h4>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-[10px] font-black text-slate-400 uppercase">{student.studentId || 'No ID'}</span>
                                                        <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                                                        <span className="text-[10px] font-bold text-slate-400">{student?.course?.name || 'Class'} · Yr {student.year}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex justify-between items-end">
                                                    <span className="text-[10px] font-black text-slate-900 leading-none">{student.assignments?.submittedCount}/{student.assignments?.totalCount}</span>
                                                    <span className="text-[10px] font-black text-primary-500 leading-none">{student.assignments?.submissionRate}%</span>
                                                </div>
                                                <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-primary-500"
                                                        style={{ width: `${student.assignments?.submissionRate}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex justify-between items-end">
                                                        <span className="text-[10px] font-black text-slate-900 leading-none">{student.attendance?.present}/{student.attendance?.total}</span>
                                                        <span className={`text-[10px] font-black leading-none ${student.attendance?.percentage < 75 ? 'text-rose-500' : 'text-emerald-500'}`}>
                                                            {student.attendance?.percentage}%
                                                        </span>
                                                    </div>
                                                    <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full ${student.attendance?.percentage < 75 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                                                            style={{ width: `${student.attendance?.percentage}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${student.status === 'Active'
                                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                                : 'bg-rose-50 text-rose-600 border border-rose-100'
                                                }`}>
                                                {student.status || 'Active'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right print:hidden">
                                            <div className="flex flex-col gap-2 ml-auto w-fit">
                                                <button
                                                    onClick={() => handleViewReport(student._id)}
                                                    className="px-5 py-2.5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-600 hover:shadow-lg hover:shadow-primary-100 transition-all flex items-center gap-2"
                                                >
                                                    <TrendingUp size={14} />
                                                    View Report
                                                </button>
                                                <button
                                                    onClick={() => handleOpenManualAssignment(student)}
                                                    className="px-5 py-2.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-2"
                                                >
                                                    <FileText size={14} />
                                                    Submit Assignment
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-8 py-20 text-center">
                                        <div className="max-w-xs mx-auto space-y-4 opacity-30">
                                            <Search size={64} className="mx-auto" />
                                            <p className="font-black text-xl">No Students Found</p>
                                            <p className="text-sm font-bold">Try adjusting your search criteria or check if students are assigned to your department.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Progress Report Modal */}
            {showReport && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-scaleUp">
                        <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                            <h2 className="text-xl font-black text-slate-900">Student Progress Report</h2>
                            <button onClick={() => setShowReport(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
                                <XCircle size={20} />
                            </button>
                        </div>

                        <div className="p-8">
                            {reportLoading ? (
                                <div className="space-y-6">
                                    <div className="h-20 bg-slate-50 animate-pulse rounded-2xl" />
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="h-32 bg-slate-50 animate-pulse rounded-2xl" />
                                        <div className="h-32 bg-slate-50 animate-pulse rounded-2xl" />
                                    </div>
                                </div>
                            ) : reportData ? (
                                <div className="space-y-8">
                                    <div className="flex items-center gap-4 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                                        <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-2xl font-black text-indigo-600 shadow-sm">
                                            {reportData.studentInfo?.name?.[0]}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-slate-900">{reportData.studentInfo?.name}</h3>
                                            <p className="text-sm font-bold text-indigo-500 uppercase tracking-widest">{reportData.studentInfo?.studentId}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="p-6 bg-emerald-50/50 rounded-3xl border border-emerald-100">
                                            <div className="flex items-center gap-2 mb-4 text-emerald-600">
                                                <Clock size={20} />
                                                <h4 className="font-black uppercase tracking-widest text-xs">Attendance</h4>
                                            </div>
                                            <div className="flex items-end gap-2">
                                                <span className="text-4xl font-black text-slate-900">{reportData.attendance?.percentage}%</span>
                                                <span className="text-sm font-bold text-emerald-600 mb-1">{reportData.attendance?.presentCount}/{reportData.attendance?.totalClasses} Days</span>
                                            </div>
                                            <div className="w-full h-2 bg-emerald-100 rounded-full mt-4 overflow-hidden">
                                                <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${reportData.attendance?.percentage}%` }} />
                                            </div>
                                        </div>

                                        <div className="p-6 bg-amber-50/50 rounded-3xl border border-amber-100">
                                            <div className="flex items-center gap-2 mb-4 text-amber-600">
                                                <Award size={20} />
                                                <h4 className="font-black uppercase tracking-widest text-xs">Academic Score</h4>
                                            </div>
                                            <div className="flex items-end gap-2">
                                                <span className="text-4xl font-black text-slate-900">{reportData.academics?.overallPercentage}%</span>
                                                <span className="text-sm font-bold text-amber-600 mb-1">Avg: {reportData.academics?.averageScore}</span>
                                            </div>
                                            <div className="w-full h-2 bg-amber-100 rounded-full mt-4 overflow-hidden">
                                                <div className="h-full bg-amber-500 transition-all duration-1000" style={{ width: `${reportData.academics?.overallPercentage}%` }} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                            <BarChart size={14} />
                                            Assignment Breakdown
                                        </h4>
                                        <div className="flex justify-between items-center">
                                            <div className="text-center px-4">
                                                <p className="text-2xl font-black text-slate-900">{reportData.academics?.gradedAssignments}</p>
                                                <p className="text-[10px] font-bold text-slate-500 uppercase">Graded</p>
                                            </div>
                                            <div className="w-px h-8 bg-slate-200" />
                                            <div className="text-center px-4">
                                                <p className="text-2xl font-black text-slate-900">{reportData.academics?.gradedAssignments > 0 ? 'Good' : 'N/A'}</p>
                                                <p className="text-[10px] font-bold text-slate-500 uppercase">Perceived Progress</p>
                                            </div>
                                            <div className="w-px h-8 bg-slate-200" />
                                            <div className="text-center px-4">
                                                <p className="text-2xl font-black text-slate-900">{reportData.attendance?.percentage > 75 ? 'Excellent' : 'Low'}</p>
                                                <p className="text-[10px] font-bold text-slate-500 uppercase">Regularity</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-10 text-slate-400">No data available</div>
                            )}
                        </div>

                        <div className="p-6 bg-slate-50/50 border-t border-slate-50 flex justify-end gap-3">
                            <button
                                onClick={() => setShowReport(false)}
                                className="px-6 py-2 bg-white text-slate-600 font-bold rounded-xl border border-slate-200 hover:bg-slate-50 transition-all"
                            >
                                Close Report
                            </button>
                            <button
                                onClick={() => window.print()}
                                className="px-6 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-black transition-all"
                            >
                                Print PDF
                            </button>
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
                                <div className="p-2 bg-white/20 rounded-xl">
                                    <FileText className="text-white" size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">Manual Submission</h2>
                                    <p className="text-indigo-100 text-xs">For {selectedStudentForAssignment?.name}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowManualAssignmentModal(false)}
                                className="text-white hover:bg-white/10 p-2 rounded-full transition-colors"
                            >
                                <XCircle size={24} />
                            </button>
                        </div>

                        <div className="p-8">
                            {successMessage ? (
                                <div className="py-10 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle size={32} className="text-green-500" />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-2">Recording Success!</h3>
                                    <p className="text-slate-500 font-medium">{successMessage}</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Select Assignment</label>
                                        <select
                                            value={manualAssignmentId}
                                            onChange={(e) => setManualAssignmentId(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all appearance-none cursor-pointer hover:bg-white"
                                        >
                                            <option value="">Choose assignment...</option>
                                            {assignments.map(a => (
                                                <option key={a._id} value={a._id}>{a.title} ({a.subject})</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Submission Notes</label>
                                        <textarea
                                            value={manualNote}
                                            onChange={(e) => setManualNote(e.target.value)}
                                            placeholder="e.g. Received via email, physically handed over..."
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none h-32 transition-all resize-none hover:bg-white"
                                        />
                                    </div>

                                    <div className="flex gap-4 pt-2">
                                        <button
                                            onClick={() => setShowManualAssignmentModal(false)}
                                            className="flex-1 py-4 font-black uppercase text-[10px] tracking-widest text-slate-700 bg-slate-100 rounded-2xl hover:bg-slate-200 transition-all"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleSubmitManualAssignment}
                                            disabled={manualLoading || !manualAssignmentId}
                                            className="flex-[2] py-4 px-8 font-black uppercase text-[10px] tracking-widest text-white bg-indigo-600 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
                                        >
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

export default TeacherStudents;

