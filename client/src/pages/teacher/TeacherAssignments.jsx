import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
    Plus, FileText, Calendar, Users, CheckCircle, Clock, AlertCircle,
    Trash2, Edit2, Eye, X, Save, ChevronDown, Award, BookOpen, Filter
} from 'lucide-react';

const Toast = ({ msg, type, onClose }) => (
    <div className={`fixed top-5 right-5 z-[999] flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl text-white text-sm font-medium transition-all ${type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
        {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
        {msg}
        <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={16} /></button>
    </div>
);

const statusColors = {
    Pending: 'bg-gray-100 text-gray-700',
    Submitted: 'bg-blue-100 text-blue-700',
    Late: 'bg-orange-100 text-orange-700',
    Graded: 'bg-green-100 text-green-700',
    Missing: 'bg-red-100 text-red-700',
};

export default function TeacherAssignments() {
    const { user, token } = useAuth();
    const [assignments, setAssignments] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);
    const [view, setView] = useState('list'); // list | create | detail
    const [selectedAssignment, setSelectedAssignment] = useState(null);
    const [gradingStudentId, setGradingStudentId] = useState(null);
    const [gradeData, setGradeData] = useState({ marksObtained: '', feedback: '' });
    const [filters, setFilters] = useState({ 
        department: user?.department?._id || user?.department || '', 
        course: user?.course?._id || user?.course || '', 
        year: '' 
    });

    const [form, setForm] = useState({
        title: '', description: '', subject: '',
        department: user?.department?._id || user?.department || '',
        course: user?.course?._id || user?.course || '',
        year: '1', semester: '1',
        dueDate: '', maxMarks: '100',
        targetType: 'all', targetStudents: []
    });

    const [classStudents, setClassStudents] = useState([]);

    // Fetch students when specific target type is selected
    useEffect(() => {
        if (form.department && form.course && form.year && form.semester && form.targetType === 'specific') {
            const params = new URLSearchParams({
                department: form.department,
                course: form.course,
                year: form.year,
                semester: form.semester
            });
            ApiService.get(`/teacher/class-students?${params.toString()}`, token)
                .then(r => setClassStudents(r.data || []))
                .catch(e => console.error('Failed to load class students', e));
        }
    }, [form.department, form.course, form.year, form.semester, form.targetType, token]);

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    const loadData = useCallback(async () => {
        try {
            setLoading(true);
            const [asgRes, deptRes] = await Promise.all([
                ApiService.getTeacherAssignments(token, filters),
                ApiService.getDepartments(token)
            ]);
            setAssignments(asgRes.data || []);
            setDepartments(deptRes.data || []);
        } catch (e) {
            showToast(e.message, 'error');
        } finally {
            setLoading(false);
        }
    }, [token, filters]);

    useEffect(() => { loadData(); }, [loadData]);

    useEffect(() => {
        if (form.department) {
            ApiService.getCourses(token, { department: form.department }).then(r => setCourses(r.data || []));
        }
    }, [form.department, token]);

    const handleCreate = async (e) => {
        e.preventDefault();

        if (form.targetType === 'specific' && form.targetStudents.length === 0) {
            return showToast('Please select at least one student from the list.', 'error');
        }

        try {
            setLoading(true);
            const payload = {
                ...form,
                targetStudents: form.targetType === 'all' ? [] : form.targetStudents
            };
            await ApiService.createAssignment(token, payload);
            showToast('Assignment created successfully!');
            setView('list');
            loadData();

            // Reset form
            setForm({
                title: '', description: '', subject: '',
                department: user?.department?._id || user?.department || '',
                course: user?.course?._id || user?.course || '',
                year: '1', semester: '1', dueDate: '', maxMarks: '100',
                targetType: 'all', targetStudents: []
            });
        } catch (e) {
            showToast(e.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this assignment?')) return;
        try {
            await ApiService.deleteAssignment(token, id);
            showToast('Assignment deleted');
            loadData();
        } catch (e) {
            showToast(e.message, 'error');
        }
    };

    const openDetail = async (id) => {
        try {
            const res = await ApiService.getAssignmentById(token, id);
            setSelectedAssignment(res.data);
            setView('detail');
        } catch (e) {
            showToast(e.message, 'error');
        }
    };

    const handleGrade = async (studentId) => {
        try {
            const res = await ApiService.gradeSubmission(token, selectedAssignment._id, studentId, {
                marksObtained: parseInt(gradeData.marksObtained),
                feedback: gradeData.feedback,
                status: 'Graded'
            });
            setSelectedAssignment(res.data);
            setGradingStudentId(null);
            setGradeData({ marksObtained: '', feedback: '' });
            showToast('Marks saved successfully!');
        } catch (e) {
            showToast(e.message, 'error');
        }
    };

    const handleManualSubmit = async (assignmentId, studentId, studentName) => {
        if (!window.confirm(`Mark assignment as received for ${studentName}?`)) return;
        try {
            setLoading(true);
            const res = await ApiService.teacherSubmitAssignmentForStudent(token, assignmentId, studentId, {
                note: 'Manually recorded by teacher'
            });
            setSelectedAssignment(res.data);
            showToast(`Recorded submission for ${studentName}`);
        } catch (e) {
            showToast(e.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const submissionRate = (a) => {
        if (!a.submissions?.length) return 0;
        const submitted = a.submissions.filter(s => ['Submitted', 'Late', 'Graded'].includes(s.status)).length;
        return Math.round((submitted / a.submissions.length) * 100);
    };

    const isOverdue = (dueDate) => new Date(dueDate) < new Date();

    return (
        <div className="space-y-6">
            {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <FileText className="w-7 h-7 text-indigo-600" />
                        Assignments
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">Create and manage student assignments</p>
                </div>
                <div className="flex gap-3">
                    {view !== 'list' && (
                        <button onClick={() => { setView('list'); setSelectedAssignment(null); }}
                            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50">
                            <X size={16} /> Back
                        </button>
                    )}
                    {view === 'list' && (
                        <button onClick={() => setView('create')}
                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-indigo-200 hover:shadow-xl transition-all font-medium">
                            <Plus size={18} /> New Assignment
                        </button>
                    )}
                </div>
            </div>

            {/* Create Form */}
            {view === 'create' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <Plus className="w-5 h-5 text-indigo-600" /> Create New Assignment
                    </h2>
                    <form onSubmit={handleCreate} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Assignment Title *</label>
                                <input type="text" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                                    placeholder="e.g., Binary Trees Implementation"
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Subject *</label>
                                <input type="text" required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
                                    placeholder="e.g., Data Structures"
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Department *</label>
                                <select required value={form.department} onChange={e => setForm({ ...form, department: e.target.value, course: '' })}
                                    disabled={((user?.role === 'Teacher' || user?.role === 'HOD') && !!user?.department)}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-500">
                                    <option value="">Select Department</option>
                                    {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Course *</label>
                                <select required value={form.course} onChange={e => setForm({ ...form, course: e.target.value })}
                                    disabled={!form.department || ((user?.role === 'Teacher' || user?.role === 'HOD') && !!user?.course)}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-500">
                                    <option value="">Select Course</option>
                                    {courses.map(c => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Year *</label>
                                <select value={form.year} onChange={e => setForm({ ...form, year: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                                    {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Semester *</label>
                                <select value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                                    {[1, 2].map(s => <option key={s} value={s}>Semester {s}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Due Date *</label>
                                <input type="datetime-local" required value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })}
                                    min={new Date().toISOString().split('T')[0] + 'T00:00'}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Max Marks *</label>
                                <input type="number" min="1" required value={form.maxMarks} onChange={e => setForm({ ...form, maxMarks: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Assign To *</label>
                                <select value={form.targetType} onChange={e => setForm({ ...form, targetType: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                                    <option value="all">All Students in Class</option>
                                    <option value="specific">Specific Students</option>
                                </select>
                            </div>
                            {form.targetType === 'specific' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5 flex justify-between">
                                        <span>Select Students *</span>
                                        <span className="text-xs text-indigo-600">{form.targetStudents.length} selected</span>
                                    </label>
                                    <div className="w-full h-40 overflow-y-auto px-4 py-2.5 rounded-xl border border-gray-200 bg-white shadow-inner">
                                        {classStudents.map(student => (
                                            <label key={student._id} className="flex items-center gap-3 mb-2 p-1.5 hover:bg-gray-50 rounded-lg cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={form.targetStudents.includes(student._id)}
                                                    onChange={(e) => {
                                                        const isChecked = e.target.checked;
                                                        setForm(prev => ({
                                                            ...prev,
                                                            targetStudents: isChecked
                                                                ? [...prev.targetStudents, student._id]
                                                                : prev.targetStudents.filter(id => id !== student._id)
                                                        }));
                                                    }}
                                                    className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 transition-colors"
                                                />
                                                <span className="text-sm font-medium text-gray-700">{student.name}</span>
                                            </label>
                                        ))}
                                        {classStudents.length === 0 && <span className="text-sm text-gray-500 italic">No students found matching class criteria.</span>}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                            <textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                                placeholder="Assignment description and instructions..."
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none resize-none" />
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                            <button type="button" onClick={() => setView('list')}
                                className="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50">Cancel</button>
                            <button type="submit" disabled={loading}
                                className="px-8 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium disabled:opacity-50 shadow-lg hover:shadow-xl transition-all">
                                {loading ? 'Creating...' : 'Create Assignment'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Detail View */}
            {view === 'detail' && selectedAssignment && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-700 p-6 text-white">
                        <h2 className="text-xl font-bold">{selectedAssignment.title}</h2>
                        <p className="text-indigo-100 text-sm mt-1">{selectedAssignment.subject} • {selectedAssignment.course?.name}</p>
                        <div className="flex flex-wrap gap-4 mt-3 text-sm">
                            <span className="flex items-center gap-1.5"><Calendar size={14} /> Due: {new Date(selectedAssignment.dueDate).toLocaleDateString()}</span>
                            <span className="flex items-center gap-1.5"><Award size={14} /> Max: {selectedAssignment.maxMarks} marks</span>
                            <span className="flex items-center gap-1.5"><Users size={14} /> {selectedAssignment.submissions?.length || 0} students</span>
                        </div>
                    </div>
                    <div className="p-6">
                        <h3 className="font-semibold text-gray-800 mb-4 text-base">Student Submissions</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-medium text-gray-600">Student</th>
                                        <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                                        <th className="px-4 py-3 text-left font-medium text-gray-600">Submitted</th>
                                        <th className="px-4 py-3 text-left font-medium text-gray-600">Marks / {selectedAssignment.maxMarks}</th>
                                        <th className="px-4 py-3 text-left font-medium text-gray-600">Feedback</th>
                                        <th className="px-4 py-3 text-right font-medium text-gray-600">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {selectedAssignment.submissions?.map(sub => (
                                        <tr key={sub._id} className="hover:bg-gray-50/50">
                                            <td className="px-4 py-3 font-medium text-gray-900">{sub.student?.name || 'Unknown'}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[sub.status] || 'bg-gray-100 text-gray-700'}`}>
                                                    {sub.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-gray-500">
                                                {sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : '—'}
                                            </td>
                                            <td className="px-4 py-3">
                                                {gradingStudentId === sub.student?._id ? (
                                                    <input type="number" min="0" max={selectedAssignment.maxMarks}
                                                        value={gradeData.marksObtained}
                                                        onChange={e => setGradeData({ ...gradeData, marksObtained: e.target.value })}
                                                        className="w-20 px-2 py-1 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-center"
                                                        placeholder="0" />
                                                ) : (
                                                    <span className="font-semibold text-indigo-700">
                                                        {sub.marksObtained != null ? sub.marksObtained : '—'}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-gray-500 text-xs max-w-[160px]">
                                                {gradingStudentId === sub.student?._id ? (
                                                    <input type="text" value={gradeData.feedback}
                                                        onChange={e => setGradeData({ ...gradeData, feedback: e.target.value })}
                                                        className="w-full px-2 py-1 border border-indigo-300 rounded-lg text-xs"
                                                        placeholder="Feedback..." />
                                                ) : (
                                                    sub.feedback || '—'
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {gradingStudentId === sub.student?._id ? (
                                                    <div className="flex gap-2 justify-end">
                                                        <button onClick={() => handleGrade(sub.student?._id)}
                                                            className="px-3 py-1.5 bg-indigo-600 text-white text-xs rounded-lg hover:bg-indigo-700 flex items-center gap-1">
                                                            <Save size={12} /> Save
                                                        </button>
                                                        <button onClick={() => setGradingStudentId(null)}
                                                            className="px-3 py-1.5 bg-gray-100 text-gray-600 text-xs rounded-lg">
                                                            Cancel
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex gap-2 justify-end">
                                                        {sub.status === 'Pending' && (
                                                            <button
                                                                onClick={() => handleManualSubmit(selectedAssignment._id, sub.student?._id, sub.student?.name)}
                                                                className="px-3 py-1.5 text-xs bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 flex items-center gap-1"
                                                            >
                                                                <FileText size={12} /> Mark Received
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => {
                                                                setGradingStudentId(sub.student?._id);
                                                                setGradeData({ marksObtained: sub.marksObtained ?? '', feedback: sub.feedback || '' });
                                                            }}
                                                            disabled={sub.status === 'Pending'}
                                                            className="px-3 py-1.5 text-xs bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1">
                                                            <Edit2 size={12} /> Grade
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* List View */}
            {view === 'list' && (
                <>
                    {/* Filters */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-3 items-center">
                        <Filter size={16} className="text-gray-400" />
                        <select value={filters.department} onChange={e => setFilters({ ...filters, department: e.target.value })}
                            disabled={(user?.role === 'Teacher' || user?.role === 'HOD') && !!user?.department}
                            className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-indigo-400 disabled:bg-gray-50 disabled:text-gray-500">
                            <option value="">All Departments</option>
                            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                        </select>
                        <select value={filters.year} onChange={e => setFilters({ ...filters, year: e.target.value })}
                            className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-indigo-400">
                            <option value="">All Years</option>
                            {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                        </select>
                        <button onClick={() => setFilters({ department: '', course: '', year: '' })}
                            className="text-sm text-indigo-600 hover:text-indigo-800 underline">Reset</button>
                        <span className="ml-auto text-sm text-gray-500">{assignments.length} assignments</span>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {[1, 2, 3].map(i => <div key={i} className="bg-white rounded-2xl h-44 animate-pulse border border-gray-100" />)}
                        </div>
                    ) : assignments.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
                            <FileText size={48} className="mb-3 opacity-30" />
                            <p className="font-medium">No assignments yet</p>
                            <p className="text-sm mt-1">Click "New Assignment" to create one</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                            {assignments.map(a => {
                                const rate = submissionRate(a);
                                const overdue = isOverdue(a.dueDate);
                                return (
                                    <div key={a._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4 hover:shadow-md transition-shadow group">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <span className="text-xs font-medium px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full">{a.subject}</span>
                                                <h3 className="font-bold text-gray-900 mt-2 text-base leading-tight line-clamp-2">{a.title}</h3>
                                            </div>
                                            <div className="flex gap-1.5 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => openDetail(a._id)}
                                                    className="p-1.5 text-indigo-500 hover:bg-indigo-50 rounded-lg">
                                                    <Eye size={15} />
                                                </button>
                                                <button onClick={() => handleDelete(a._id)}
                                                    className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg">
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3">
                                            <span className="flex items-center gap-1"><BookOpen size={12} />{a.course?.name}</span>
                                            <span className={`flex items-center gap-1 ${overdue ? 'text-red-500' : ''}`}>
                                                <Calendar size={12} />
                                                {overdue ? 'Overdue: ' : 'Due: '}{new Date(a.dueDate).toLocaleDateString()}
                                            </span>
                                        </div>

                                        <div className="flex justify-between items-center pt-1 border-t border-gray-50">
                                            <div className="flex gap-2">
                                                <span className="text-xs text-gray-500">{a.submissions?.filter(s => s.status === 'Graded').length || 0} graded</span>
                                                <span className="text-gray-200">•</span>
                                                <span className="text-xs text-gray-500">{a.submissions?.filter(s => s.status === 'Pending').length || 0} pending</span>
                                            </div>
                                            <button onClick={() => openDetail(a._id)}
                                                className="text-xs text-indigo-600 font-medium hover:text-indigo-800">View All →</button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
