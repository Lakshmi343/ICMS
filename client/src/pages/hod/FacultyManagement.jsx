import React, { useState, useEffect } from 'react';
import { Search, Filter, Loader2, BookOpen, User as UserIcon, CheckCircle2, XCircle, Plus, Trash2, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import { X, CheckCircle, AlertCircle } from 'lucide-react';

const Toast = ({ message, type, onClose }) => (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl shadow-xl text-white text-sm font-medium transition-all animate-in slide-in-from-bottom-5 duration-300 ${type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
        {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
        {message}
        <button onClick={onClose} className="ml-2 hover:opacity-75 transition-opacity"><X size={16} /></button>
    </div>
);

const FacultyManagement = () => {
    const { token, user } = useAuth();
    const [teachers, setTeachers] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [assignedSubjects, setAssignedSubjects] = useState([]);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState(null);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    };

    useEffect(() => {
        fetchData();
    }, [token]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [teachersRes, subjectsRes] = await Promise.all([
                ApiService.getDepartmentTeachers(token),
                ApiService.getSubjects(token, { department: user.department?._id || user.department })
            ]);
            setTeachers(teachersRes.data || []);
            setSubjects(subjectsRes.data || []);
        } catch (error) {
            showToast(error.message || 'Failed to fetch department data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenAssignmentModal = (teacher) => {
        setSelectedTeacher(teacher);
        setAssignedSubjects(teacher.subjects.map(s => typeof s === 'object' ? s._id : s));
        setShowModal(true);
    };

    const handleToggleSubject = (subjectId) => {
        setAssignedSubjects(prev =>
            prev.includes(subjectId)
                ? prev.filter(id => id !== subjectId)
                : [...prev, subjectId]
        );
    };

    const handleSaveAssignment = async () => {
        try {
            setSaving(true);
            await ApiService.assignSubjectsToTeacher(token, selectedTeacher._id, assignedSubjects);
            showToast('Subjects assigned successfully');
            setShowModal(false);
            fetchData(); // Refresh list
        } catch (error) {
            showToast(error.message || 'Failed to assign subjects', 'error');
        } finally {
            setSaving(false);
        }
    };

    const filteredTeachers = teachers.filter(t =>
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="animate-spin text-primary-600" size={40} />
            </div>
        );
    }

    return (
        <div className="space-y-6 container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
                        <UserIcon className="text-primary-600" />
                        Faculty Management
                    </h1>
                    <p className="text-slate-500 mt-1">Manage subject assignments for teachers in your department</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/30 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        {teachers.length} Active Teachers
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-600 font-semibold text-sm uppercase tracking-wider">
                                <th className="px-8 py-5">Teacher</th>
                                <th className="px-8 py-5">Department</th>
                                <th className="px-8 py-5">Assigned Subjects</th>
                                <th className="px-8 py-5 text-center">Status</th>
                                <th className="px-8 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredTeachers.map((teacher) => (
                                <tr key={teacher._id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center text-primary-700 font-bold text-lg border-2 border-primary-100 shadow-sm">
                                                {teacher.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors">{teacher.name}</div>
                                                <div className="text-sm text-slate-500 flex items-center gap-1">
                                                    {teacher.email}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="text-sm font-semibold text-slate-700">
                                            {typeof teacher.department === 'object' ? teacher.department.name : teacher.department || 'N/A'}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex flex-wrap gap-2 max-w-md">
                                            {teacher.subjects && teacher.subjects.length > 0 ? (
                                                teacher.subjects.map((sub, idx) => (
                                                    <span key={idx} className="inline-flex items-center px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-100 shadow-sm">
                                                        {sub.name || sub}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-slate-400 italic text-sm">No subjects assigned</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <span className="inline-flex items-center px-3 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full border border-green-100">
                                            {teacher.status || 'Active'}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <button
                                            onClick={() => handleOpenAssignmentModal(teacher)}
                                            className="px-4 py-2 bg-primary-600 text-white text-sm font-bold rounded-lg hover:bg-primary-700 transition-all shadow-md shadow-primary-600/20 flex items-center gap-2 ml-auto"
                                        >
                                            <BookOpen size={16} />
                                            Assign Subjects
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredTeachers.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="px-8 py-20 text-center text-slate-500">
                                        <div className="flex flex-col items-center gap-3">
                                            <UserIcon size={48} className="text-slate-200" />
                                            <p className="text-lg font-medium">No teachers found</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Assignment Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h2 className="text-2xl font-black text-slate-900">Assign Subjects</h2>
                                <p className="text-slate-500 mt-1 italic">Assigning to: <span className="font-bold text-primary-600">{selectedTeacher?.name}</span></p>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
                            >
                                <XCircle size={28} />
                            </button>
                        </div>

                        <div className="p-8 max-height-[60vh] overflow-y-auto">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {subjects.map((subject) => {
                                    const isAssigned = assignedSubjects.includes(subject._id);
                                    return (
                                        <div
                                            key={subject._id}
                                            onClick={() => handleToggleSubject(subject._id)}
                                            className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-4 ${isAssigned
                                                ? 'border-primary-500 bg-primary-50/50 shadow-inner'
                                                : 'border-slate-100 hover:border-slate-200 bg-white hover:bg-slate-50 shadow-sm'
                                                }`}
                                        >
                                            <div className={`mt-1 h-5 w-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${isAssigned ? 'bg-primary-600 border-primary-600' : 'border-slate-300'
                                                }`}>
                                                {isAssigned && <CheckCircle2 className="text-white w-4 h-4" />}
                                            </div>
                                            <div>
                                                <div className={`font-bold ${isAssigned ? 'text-primary-900' : 'text-slate-900'}`}>
                                                    {subject.name}
                                                </div>
                                                <div className="text-xs text-slate-500 font-mono mt-1">
                                                    {subject.code} • Sem {subject.semester} • {subject.year} Year
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                {subjects.length === 0 && (
                                    <div className="col-span-2 text-center py-10 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 text-slate-500">
                                        No subjects available for your department.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-8 bg-slate-50/50 flex gap-4 border-t border-slate-100">
                            <button
                                onClick={() => setShowModal(false)}
                                className="flex-1 py-4 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-all border border-slate-200"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveAssignment}
                                disabled={saving}
                                className="flex-1 py-4 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/30 flex items-center justify-center gap-3 disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                {saving ? 'Saving...' : 'Save Assignments'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default FacultyManagement;
