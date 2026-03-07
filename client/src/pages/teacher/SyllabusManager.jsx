import React, { useState, useEffect } from 'react';
import {
    BookOpen, Upload, FileText, Trash2, Download, Search,
    Filter, Plus, AlertCircle, CheckCircle, Clock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const SyllabusManager = () => {
    const { token, user } = useAuth();
    const [syllabusList, setSyllabusList] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        subject: '',
        title: '',
        description: '',
        file: null
    });

    const [filters, setFilters] = useState({
        subject: '',
        search: ''
    });

    useEffect(() => {
        fetchData();
        fetchSubjects();
    }, [token]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await ApiService.get('/teacher/syllabus', token);
            setSyllabusList(res.data || []);
        } catch (error) {
            console.error('Error fetching syllabus:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSubjects = async () => {
        try {
            // Reusing user's assigned subjects
            setSubjects(user?.subjects || []);
        } catch (error) {
            console.error('Error fetching subjects:', error);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        try {
            setUploading(true);
            const data = new FormData();
            data.append('subject', formData.subject);
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('file', formData.file);

            // Add other required fields from user context
            const selectedSubject = subjects.find(s => s._id === formData.subject);
            data.append('department', user.department?._id || user.department);
            data.append('course', selectedSubject?.course || '');
            data.append('year', selectedSubject?.year || '');
            data.append('semester', selectedSubject?.semester || '');

            await ApiService.post('/teacher/syllabus', data, token);
            setShowUploadModal(false);
            setFormData({ subject: '', title: '', description: '', file: null });
            fetchData();
        } catch (error) {
            console.error('Upload failed:', error);
            alert(error.response?.data?.message || 'Failed to upload syllabus');
        } finally {
            setUploading(false);
        }
    };

    const filteredSyllabus = syllabusList.filter(item => {
        const matchesSubject = !filters.subject || item.subject?._id === filters.subject;
        const matchesSearch = !filters.search || item.title.toLowerCase().includes(filters.search.toLowerCase());
        return matchesSubject && matchesSearch;
    });

    return (
        <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900">Syllabus Management</h1>
                    <p className="text-slate-500">Upload and manage subject syllabus for your students</p>
                </div>
                <button
                    onClick={() => setShowUploadModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 shadow-lg shadow-primary-200 transition-all active:scale-95"
                >
                    <Plus size={18} />
                    Upload Syllabus
                </button>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-wrap gap-4 items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by title..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                        value={filters.search}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    />
                </div>
                <select
                    className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none"
                    value={filters.subject}
                    onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
                >
                    <option value="">All Subjects</option>
                    {subjects.map(s => (
                        <option key={s._id} value={s._id}>{s.name}</option>
                    ))}
                </select>
            </div>

            {/* Syllabus Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => <div key={i} className="h-48 bg-white rounded-2xl animate-pulse border border-slate-100" />)}
                </div>
            ) : filteredSyllabus.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredSyllabus.map(item => (
                        <div key={item._id} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4">
                                <a
                                    href={item.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2 text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
                                >
                                    <Download size={18} />
                                </a>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                                <FileText size={24} />
                            </div>
                            <h3 className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors">{item.title}</h3>
                            <p className="text-xs text-primary-600 font-bold mt-1 uppercase tracking-wider">{item.subject?.name || 'Subject'}</p>
                            <p className="text-sm text-slate-500 mt-3 line-clamp-2">{item.description}</p>

                            <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                                <div className="flex items-center gap-1">
                                    <Clock size={12} />
                                    {new Date(item.createdAt).toLocaleDateString()}
                                </div>
                                <div className="flex items-center gap-1">
                                    <BookOpen size={12} />
                                    {item.semester} {item.year} Year
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-100">
                    <BookOpen size={48} className="mx-auto text-slate-200 mb-4" />
                    <h3 className="text-lg font-bold text-slate-600">No Syllabus Uploaded</h3>
                    <p className="text-slate-400 max-w-xs mx-auto mt-2">Get started by uploading your first subject syllabus for the students.</p>
                </div>
            )}

            {/* Upload Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl animate-scaleUp overflow-hidden">
                        <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                            <h2 className="text-xl font-black text-slate-900">Upload Syllabus</h2>
                            <button onClick={() => setShowUploadModal(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
                                <XCircle size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleUpload} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Subject</label>
                                <select
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                                    required
                                    value={formData.subject}
                                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                >
                                    <option value="">Select Subject</option>
                                    {subjects.map(s => (
                                        <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Title</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                                    placeholder="e.g. Computer Science Syllabus 2024"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Description</label>
                                <textarea
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                                    placeholder="Brief description of the syllabus content..."
                                    rows="3"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Syllabus File (PDF/DOC)</label>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-200 border-dashed rounded-2xl hover:border-primary-400 transition-colors bg-slate-50 cursor-pointer relative">
                                    <input
                                        type="file"
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                        accept=".pdf,.doc,.docx"
                                        required
                                        onChange={(e) => setFormData({ ...formData, file: e.target.files[0] })}
                                    />
                                    <div className="space-y-1 text-center">
                                        <Upload className="mx-auto h-10 w-10 text-slate-400" />
                                        <div className="text-sm text-slate-600">
                                            {formData.file ? (
                                                <span className="font-bold text-primary-600">{formData.file.name}</span>
                                            ) : (
                                                <span>Click to upload or drag and drop</span>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-500">PDF, DOC up to 10MB</p>
                                    </div>
                                </div>
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowUploadModal(false)}
                                    className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className="flex-1 px-4 py-2.5 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 shadow-lg shadow-primary-200 disabled:opacity-50"
                                >
                                    {uploading ? 'Uploading...' : 'Upload Now'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SyllabusManager;
