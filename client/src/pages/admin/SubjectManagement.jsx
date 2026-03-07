import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Search, Filter, Edit2, Trash2, X, CheckCircle, AlertCircle, Loader2, ChevronRight, GraduationCap, Building2, Calendar, Book
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import { useAcademic } from '../../hooks/useApi';

const SubjectManagement = () => {
    const { token } = useAuth();
    const { departments, fetchDepartments, courses, fetchCourses } = useAcademic(token);

    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingSubject, setEditingSubject] = useState(null);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);


    const [filters, setFilters] = useState({
        department: '',
        course: '',
        year: ''
    });

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        department: '',
        course: '',
        year: '',
        semester: '',
        credits: 3,
        description: ''
    });

    useEffect(() => {
        fetchDepartments();
        loadSubjects();
    }, []);

    useEffect(() => {
        if (filters.department) {
            fetchCourses({ department: filters.department });
        } else {

        }
    }, [filters.department]);

    const selectedCourse = courses.find(c => c._id === (formData.course || filters.course));
    const availableYears = selectedCourse ? Array.from({ length: selectedCourse.durationYears }, (_, i) => i + 1) : [];

    const getSemestersForYear = (year) => {
        if (!selectedCourse || !year) return [];
        const yearStruct = selectedCourse.yearStructure.find(y => y.year === Number(year));
        return yearStruct ? yearStruct.semesters : [];
    };

    const loadSubjects = async (currentFilters = filters) => {
        try {
            setLoading(true);
            const response = await ApiService.getSubjects(token, currentFilters);
            setSubjects(response.data || []);
        } catch (err) {
            setError('Failed to load subjects');
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        const newFilters = { ...filters, [name]: value };
        if (name === 'department') newFilters.course = '';
        if (name === 'course') newFilters.year = '';

        setFilters(newFilters);
        loadSubjects(newFilters);
    };

    const [bulkSubjects, setBulkSubjects] = useState([{ name: '', code: '', credits: 3 }]);

    const addBulkRow = () => {
        setBulkSubjects([...bulkSubjects, { name: '', code: '', credits: 3 }]);
    };

    const removeBulkRow = (index) => {
        if (bulkSubjects.length > 1) {
            setBulkSubjects(bulkSubjects.filter((_, i) => i !== index));
        }
    };

    const updateBulkRow = (index, field, value) => {
        const updated = [...bulkSubjects];
        updated[index][field] = value;
        setBulkSubjects(updated);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setActionLoading(true);
            setError(null);

            if (editingSubject) {
                await ApiService.updateSubject(token, editingSubject._id, formData);
                setSuccess('Subject updated successfully');
            } else {
              
                const bulkData = {
                    department: formData.department,
                    course: formData.course,
                    year: formData.year,
                    semester: formData.semester,
                    subjects: bulkSubjects
                };
                const res = await ApiService.createSubjectsBulk(token, bulkData);
                setSuccess(res.message);
            }

            setShowModal(false);
            loadSubjects();
            resetForm();
        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this subject?')) return;
        try {
            setActionLoading(true);
            await ApiService.deleteSubject(token, id);
            setSuccess('Subject deleted successfully');
            loadSubjects();
        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const openEditModal = (subject) => {
        setEditingSubject(subject);
        setFormData({
            name: subject.name,
            code: subject.code,
            department: subject.department._id || subject.department,
            course: subject.course._id || subject.course,
            year: subject.year,
            semester: subject.semester,
            credits: subject.credits || 3,
            description: subject.description || ''
        });
      
        fetchCourses({ department: subject.department._id || subject.department });
        setShowModal(true);
    };

    const resetForm = () => {
        setEditingSubject(null);
        setFormData({
            name: '',
            code: '',
            department: '',
            course: '',
            year: '',
            semester: '',
            credits: 3,
            description: ''
        });
        setBulkSubjects([{ name: '', code: '', credits: 3 }]);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Book className="text-primary-600" />
                        Subject Management
                    </h1>
                    <p className="text-slate-500">Add and manage curriculum subjects for all courses.</p>
                </div>
                <button
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-primary-600/20"
                >
                    <Plus size={20} />
                    Add Multiple Subjects
                </button>
            </div>

          
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <select
                        name="department"
                        value={filters.department}
                        onChange={handleFilterChange}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                    >
                        <option value="">All Departments</option>
                        {departments.map(dept => (
                            <option key={dept._id} value={dept._id}>{dept.name}</option>
                        ))}
                    </select>
                </div>
                <div className="relative">
                    <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <select
                        name="course"
                        value={filters.course}
                        onChange={handleFilterChange}
                        disabled={!filters.department}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                    >
                        <option value="">All Courses</option>
                        {courses.map(course => (
                            <option key={course._id} value={course._id}>{course.name}</option>
                        ))}
                    </select>
                </div>
                <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <select
                        name="year"
                        value={filters.year}
                        onChange={handleFilterChange}
                        disabled={!filters.course}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                    >
                        <option value="">All Years</option>
                        {availableYears.map(year => (
                            <option key={year} value={year}>Year {year}</option>
                        ))}
                    </select>
                </div>
                <button
                    onClick={() => { setFilters({ department: '', course: '', year: '' }); loadSubjects({ department: '', course: '', year: '' }); }}
                    className="flex md:hidden lg:flex items-center justify-center gap-2 text-slate-500 font-bold hover:text-primary-600 transition-colors"
                >
                    <X size={18} />
                    Reset Filters
                </button>
            </div>

            {error && (
                <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl animate-shake">
                    <AlertCircle size={20} />
                    <span className="text-sm font-bold">{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto"><X size={18} /></button>
                </div>
            )}
            {success && (
                <div className="flex items-center gap-3 bg-green-50 border border-green-100 text-green-600 p-4 rounded-xl animate-bounce-in">
                    <CheckCircle size={20} />
                    <span className="text-sm font-bold">{success}</span>
                    <button onClick={() => setSuccess(null)} className="ml-auto"><X size={18} /></button>
                </div>
            )}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Subject Details</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Academic Position</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Credits</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-20 text-center">
                                        <Loader2 className="mx-auto animate-spin text-primary-500 mb-2" size={32} />
                                        <p className="text-slate-400 font-medium">Fetching subjects...</p>
                                    </td>
                                </tr>
                            ) : subjects.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-20 text-center">
                                        <BookOpen className="mx-auto text-slate-200 mb-2" size={48} />
                                        <p className="text-slate-400 font-medium font-bold">No subjects found</p>
                                        <p className="text-slate-400 text-xs">Try adjusting your filters or add a new subject.</p>
                                    </td>
                                </tr>
                            ) : (
                                subjects.map((subject) => (
                                    <tr key={subject._id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-sm">
                                                    {subject.code.slice(0, 2)}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-slate-900">{subject.name}</div>
                                                    <div className="text-[10px] text-primary-600 font-bold uppercase tracking-wider">{subject.code}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                                                    <span>{subject.course?.name}</span>
                                                    <ChevronRight size={12} className="text-slate-300" />
                                                    <span className="text-primary-600">Year {subject.year}</span>
                                                </div>
                                                <div className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">
                                                    {subject.semester} • {subject.department?.name}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                                                {subject.credits} Credits
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => openEditModal(subject)}
                                                    className="p-2 hover:bg-white hover:shadow-md rounded-lg text-slate-400 hover:text-primary-600 transition-all"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(subject._id)}
                                                    className="p-2 hover:bg-white hover:shadow-md rounded-lg text-slate-400 hover:text-red-600 transition-all"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

       
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
                    <form onSubmit={handleSubmit} className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl animate-scale-up overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">{editingSubject ? 'Edit Subject' : 'Add Multiple Subjects'}</h3>
                                <p className="text-xs text-slate-500">Enter common academic details and list your subjects.</p>
                            </div>
                            <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 border border-slate-200 p-2 rounded-xl">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-8 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
                           
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Department</label>
                                    <select
                                        required
                                        className="w-full px-4 py-2.5 bg-white border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium shadow-sm"
                                        value={formData.department}
                                        onChange={(e) => {
                                            setFormData({ ...formData, department: e.target.value, course: '', year: '', semester: '' });
                                            fetchCourses({ department: e.target.value });
                                        }}
                                    >
                                        <option value="">Select Department</option>
                                        {departments.map(dept => (
                                            <option key={dept._id} value={dept._id}>{dept.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Course</label>
                                    <select
                                        required
                                        disabled={!formData.department}
                                        className="w-full px-4 py-2.5 bg-white border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium shadow-sm"
                                        value={formData.course}
                                        onChange={(e) => setFormData({ ...formData, course: e.target.value, year: '', semester: '' })}
                                    >
                                        <option value="">Select Course</option>
                                        {courses.map(course => (
                                            <option key={course._id} value={course._id}>{course.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Year</label>
                                    <select
                                        required
                                        disabled={!formData.course}
                                        className="w-full px-4 py-2.5 bg-white border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium shadow-sm"
                                        value={formData.year}
                                        onChange={(e) => setFormData({ ...formData, year: e.target.value, semester: '' })}
                                    >
                                        <option value="">Select Year</option>
                                        {availableYears.map(year => (
                                            <option key={year} value={year}>Year {year}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Semester</label>
                                    <select
                                        required
                                        disabled={!formData.year}
                                        className="w-full px-4 py-2.5 bg-white border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium shadow-sm"
                                        value={formData.semester}
                                        onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                                    >
                                        <option value="">Select Semester</option>
                                        {getSemestersForYear(formData.year).map(sem => (
                                            <option key={sem} value={sem}>{sem}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                   
                            <div className="space-y-4">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-tight">Subject Entries</h4>
                                    {!editingSubject && (
                                        <button
                                            type="button"
                                            onClick={addBulkRow}
                                            className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 bg-primary-50 px-3 py-1.5 rounded-lg transition-colors"
                                        >
                                            <Plus size={14} />
                                            Add Subject Row
                                        </button>
                                    )}
                                </div>

                                {editingSubject ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white border border-slate-100 p-4 rounded-2xl shadow-sm">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Subject Name</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full px-4 py-1.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Code</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full px-4 py-1.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium uppercase"
                                                value={formData.code}
                                                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1 md:col-span-2">
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Credits</label>
                                            <input
                                                type="number"
                                                required
                                                className="w-full px-4 py-1.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                                                value={formData.credits}
                                                onChange={(e) => setFormData({ ...formData, credits: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {bulkSubjects.map((sub, idx) => (
                                            <div key={idx} className="flex gap-3 items-end bg-white border border-slate-100 p-4 rounded-2xl shadow-sm group/row relative group">
                                                <div className="flex-1 space-y-1">
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Name</label>
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder="Subject Name"
                                                        className="w-full px-4 py-1.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                                                        value={sub.name}
                                                        onChange={(e) => updateBulkRow(idx, 'name', e.target.value)}
                                                    />
                                                </div>
                                                <div className="w-40 space-y-1">
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Code</label>
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder="Code"
                                                        className="w-full px-4 py-1.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium uppercase"
                                                        value={sub.code}
                                                        onChange={(e) => updateBulkRow(idx, 'code', e.target.value)}
                                                    />
                                                </div>
                                                <div className="w-24 space-y-1">
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Credits</label>
                                                    <input
                                                        type="number"
                                                        required
                                                        className="w-full px-4 py-1.5 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500 font-medium"
                                                        value={sub.credits}
                                                        onChange={(e) => updateBulkRow(idx, 'credits', e.target.value)}
                                                    />
                                                </div>
                                                {bulkSubjects.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeBulkRow(idx)}
                                                        className="mb-1 p-2 bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition-colors border border-red-100 opacity-0 group-hover:opacity-100"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-8 bg-slate-50/50 flex gap-3 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors border border-slate-200"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={actionLoading}
                                className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-primary-600/20 flex items-center justify-center gap-2"
                            >
                                {actionLoading ? <Loader2 size={18} className="animate-spin" /> : editingSubject ? 'Update Subject' : `Save ${bulkSubjects.length} Subjects`}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default SubjectManagement;
