import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
    Search, Filter, CheckCircle, Save, Award, BookOpen,
    X, AlertCircle, Users, RefreshCw, ChevronDown
} from 'lucide-react';

const Toast = ({ msg, type, onClose }) => (
    <div className={`fixed top-5 right-5 z-[999] flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl text-white text-sm font-medium ${type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
        {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
        {msg}
        <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={16} /></button>
    </div>
);

const gradeColor = g => {
    if (!g) return 'text-gray-400';
    if (g === 'A+' || g === 'A') return 'text-emerald-600 font-bold';
    if (g === 'B+' || g === 'B') return 'text-blue-600 font-bold';
    if (g === 'C+' || g === 'C') return 'text-amber-600 font-bold';
    return 'text-red-600 font-bold';
};

export default function Evaluation() {
    const { token, user } = useAuth();
    const [exams, setExams] = useState([]);
    const [selectedExam, setSelectedExam] = useState(null);
    const [examDetail, setExamDetail] = useState(null);
    const [students, setStudents] = useState([]);
    const [search, setSearch] = useState('');
    const [departments, setDepartments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [filters, setFilters] = useState({ 
        department: user?.department?._id || user?.department || '',
        course: user?.course?._id || user?.course || '',
        year: '', 
        examType: '' 
    });
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState(null);
    const [marksData, setMarksData] = useState({});

    // Fetch courses when department changes
    useEffect(() => {
        if (filters.department) {
            ApiService.getCourses(token, { department: filters.department })
                .then(r => setCourses(r.data || []))
                .catch(err => console.error('Failed to load courses:', err));
        } else {
            setCourses([]);
        }
    }, [filters.department, token]);

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    const loadExams = useCallback(async () => {
        try {
            setLoading(true);
            const cleanFilters = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
            const res = await ApiService.get(`/exams?${new URLSearchParams(cleanFilters).toString()}`, token);
            setExams(res.data || []);
        } catch (e) {
            showToast(e.message, 'error');
        } finally {
            setLoading(false);
        }
    }, [token, filters]);

    useEffect(() => {
        loadExams();
        ApiService.getDepartments(token).then(r => setDepartments(r.data || []));
    }, [loadExams, token]);

    const loadExamDetail = useCallback(async (examId) => {
        try {
            setLoading(true);
            const res = await ApiService.get(`/exams/${examId}`, token);
            const exam = res.data;
            setExamDetail(exam);

            // Load students for this class
            const studRes = await ApiService.getClassStudents(token, {
                department: exam.department?._id,
                course: exam.course?._id,
                year: exam.year
            });
            const studs = studRes.data || [];
            setStudents(studs);

            // Initialize marks from existing results
            const init = {};
            studs.forEach(s => {
                const existing = exam.results?.find(r => r.student?._id?.toString() === s._id?.toString());
                init[s._id] = { marks: existing?.marksObtained ?? '', remarks: existing?.remarks || '' };
            });
            setMarksData(init);
        } catch (e) {
            showToast(e.message, 'error');
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (selectedExam) loadExamDetail(selectedExam);
    }, [selectedExam, loadExamDetail]);

    const handleSaveMarks = async () => {
        if (!examDetail) return;
        try {
            setSaving(true);
            const results = students
                .filter(s => marksData[s._id]?.marks !== '' && marksData[s._id]?.marks != null)
                .map(s => ({
                    student: s._id,
                    marksObtained: parseInt(marksData[s._id].marks),
                    status: 'Present',
                    remarks: marksData[s._id].remarks || ''
                }));

            await ApiService.enterInternalMarks(token, { examId: examDetail._id, results });
            showToast('Internal marks saved successfully!');
            loadExamDetail(selectedExam);
        } catch (e) {
            showToast(e.message, 'error');
        } finally {
            setSaving(false);
        }
    };

    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase())
    );

    const filledCount = students.filter(s => marksData[s._id]?.marks !== '' && marksData[s._id]?.marks != null).length;

    return (
        <div className="space-y-6">
            {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Award className="w-7 h-7 text-indigo-600" /> Evaluation & Marks
                </h1>
                <p className="text-gray-500 text-sm mt-1">Enter internal marks and review student performance</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Exam List Sidebar */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Filters */}
                    <div className="p-4 border-b border-gray-100 space-y-3">
                        <p className="text-sm font-semibold text-gray-700">Select Exam</p>
                        <select value={filters.examType} onChange={e => setFilters(p => ({ ...p, examType: e.target.value }))}
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400 bg-white">
                            <option value="">All Types</option>
                            {['Internal', 'External', 'Midterm', 'Final', 'Practical', 'Viva', 'Assignment'].map(t =>
                                <option key={t} value={t}>{t}</option>)}
                        </select>
                        <select 
                            value={filters.department} 
                            onChange={e => setFilters(p => ({ ...p, department: e.target.value, course: '' }))}
                            disabled={(user?.role === 'Teacher' || user?.role === 'HOD') && !!user?.department}
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400 bg-white disabled:bg-gray-50 disabled:text-gray-400">
                            <option value="">All Departments</option>
                            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                        </select>
                        <select 
                            value={filters.course} 
                            onChange={e => setFilters(p => ({ ...p, course: e.target.value }))}
                            disabled={!filters.department || ((user?.role === 'Teacher' || user?.role === 'HOD') && !!user?.course)}
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400 bg-white disabled:bg-gray-50 disabled:text-gray-400">
                            <option value="">All Courses</option>
                            {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                        <select value={filters.year} onChange={e => setFilters(p => ({ ...p, year: e.target.value }))}
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400 bg-white">
                            <option value="">All Years</option>
                            {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                        </select>
                    </div>

                    {loading && !examDetail ? (
                        <div className="p-6 text-center text-gray-400 text-sm">Loading exams...</div>
                    ) : exams.length === 0 ? (
                        <div className="p-6 text-center text-gray-400 text-sm">No exams found</div>
                    ) : (
                        <div className="max-h-96 overflow-y-auto divide-y divide-gray-50">
                            {exams.map(exam => (
                                <button key={exam._id} onClick={() => setSelectedExam(exam._id)}
                                    className={`w-full text-left p-4 hover:bg-gray-50 transition-colors group ${selectedExam === exam._id ? 'bg-indigo-50 border-l-2 border-indigo-500' : ''}`}>
                                    <p className="font-semibold text-gray-900 text-sm line-clamp-1">{exam.title}</p>
                                    <div className="flex flex-wrap gap-2 mt-1.5">
                                        <span className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full">{exam.examType}</span>
                                        <span className="text-xs text-gray-400">{exam.course?.code}</span>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">
                                        {new Date(exam.examDate).toLocaleDateString()} • Max: {exam.maxMarks}
                                    </p>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Marks Entry */}
                <div className="lg:col-span-2">
                    {!examDetail ? (
                        <div className="h-full flex items-center justify-center bg-white rounded-2xl border border-dashed border-gray-200 py-24 text-gray-400">
                            <div className="text-center">
                                <Award size={48} className="mx-auto mb-3 opacity-20" />
                                <p>Select an exam from the left to enter marks</p>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                            {/* Exam Header */}
                            <div className="bg-gradient-to-r from-indigo-600 to-purple-700 p-6 text-white">
                                <h2 className="text-xl font-bold">{examDetail.title}</h2>
                                <p className="text-indigo-100 text-sm mt-1">
                                    {examDetail.course?.name} • {examDetail.examType} • Max: {examDetail.maxMarks} marks
                                </p>
                                <div className="flex gap-4 mt-3 text-sm text-indigo-100">
                                    <span>📅 {new Date(examDetail.examDate).toLocaleDateString()}</span>
                                    <span>📍 {examDetail.venue}</span>
                                    <span>Pass: {examDetail.passingMarks}</span>
                                </div>
                            </div>

                            {/* Progress bar */}
                            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-gray-600">Marks entered: <span className="font-bold text-indigo-700">{filledCount}</span> / {students.length}</span>
                                    <div className="flex gap-3">
                                        <div className="relative">
                                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input type="text" placeholder="Search student..." value={search} onChange={e => setSearch(e.target.value)}
                                                className="pl-9 pr-4 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-400 w-48" />
                                        </div>
                                        <button onClick={() => loadExamDetail(selectedExam)} className="p-1.5 text-gray-400 hover:text-indigo-600">
                                            <RefreshCw size={16} />
                                        </button>
                                    </div>
                                </div>
                                <div className="h-1.5 bg-gray-200 rounded-full">
                                    <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                                        style={{ width: `${students.length > 0 ? (filledCount / students.length) * 100 : 0}%` }} />
                                </div>
                            </div>

                            {/* Marks Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                                            <th className="px-5 py-3 text-center text-xs font-medium text-gray-500 uppercase w-28">Marks / {examDetail.maxMarks}</th>
                                            <th className="px-5 py-3 text-center text-xs font-medium text-gray-500 uppercase w-16">Grade</th>
                                            <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {filteredStudents.length === 0 ? (
                                            <tr><td colSpan={4} className="px-5 py-8 text-center text-gray-400">
                                                {students.length === 0 ? 'No students in this class' : 'No results found'}
                                            </td></tr>
                                        ) : filteredStudents.map(student => {
                                            const existing = examDetail.results?.find(r => r.student?._id?.toString() === student._id?.toString());
                                            const marks = marksData[student._id]?.marks;
                                            const grade = existing?.grade || (marks !== '' && marks != null
                                                ? (() => {
                                                    const pct = (parseInt(marks) / examDetail.maxMarks) * 100;
                                                    if (pct >= 90) return 'A+';
                                                    if (pct >= 80) return 'A';
                                                    if (pct >= 70) return 'B+';
                                                    if (pct >= 60) return 'B';
                                                    if (pct >= 50) return 'C+';
                                                    if (pct >= 40) return 'C';
                                                    if (pct >= 35) return 'D';
                                                    return 'F';
                                                })()
                                                : null);

                                            return (
                                                <tr key={student._id} className="hover:bg-gray-50/50">
                                                    <td className="px-5 py-3.5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-700">
                                                                {student.name.charAt(0)}
                                                            </div>
                                                            <div>
                                                                <p className="font-medium text-gray-900">{student.name}</p>
                                                                <p className="text-xs text-gray-400">{student.email}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <input type="number" min="0" max={examDetail.maxMarks}
                                                            value={marksData[student._id]?.marks ?? ''}
                                                            onChange={e => setMarksData(p => ({
                                                                ...p,
                                                                [student._id]: { ...p[student._id], marks: e.target.value }
                                                            }))}
                                                            placeholder="—"
                                                            className="w-24 px-3 py-1.5 text-center border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-transparent outline-none text-sm" />
                                                    </td>
                                                    <td className={`px-5 py-3.5 text-center ${gradeColor(grade)}`}>
                                                        {grade || '—'}
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <input type="text"
                                                            value={marksData[student._id]?.remarks ?? ''}
                                                            onChange={e => setMarksData(p => ({
                                                                ...p,
                                                                [student._id]: { ...p[student._id], remarks: e.target.value }
                                                            }))}
                                                            placeholder="Optional remarks..."
                                                            className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-transparent outline-none text-sm" />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Save Button */}
                            <div className="p-5 border-t border-gray-100 flex justify-between items-center">
                                <p className="text-sm text-gray-500">
                                    {filledCount} of {students.length} marks filled
                                </p>
                                <button onClick={handleSaveMarks} disabled={saving || filledCount === 0}
                                    className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl disabled:opacity-50 transition-all">
                                    <Save size={18} />
                                    {saving ? 'Saving...' : 'Save Internal Marks'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
