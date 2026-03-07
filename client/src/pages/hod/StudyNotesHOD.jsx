import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
    Upload,
    FileText,
    Download,
    Edit2,
    Trash2,
    X,
    Save,
    AlertCircle,
    CheckCircle,
    BookOpen,
    Calendar,
    User
} from 'lucide-react';

const StudyNotesHOD = () => {
    const { user, token } = useAuth();
    const [notes, setNotes] = useState([]);
    const [allNotes, setAllNotes] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [degreeTypes, setDegreeTypes] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [showUploadForm, setShowUploadForm] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [activeTab, setActiveTab] = useState('my-notes'); // 'my-notes' or 'department-notes'

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        department: user?.department?._id || user?.department || '',
        degreeType: '',
        course: user?.course?._id || user?.course || '',
        year: user?.year?.toString() || '1',
        semester: user?.semester?.toString() || '1',
        tags: '',
        file: null
    });

    // Filters for "All Department Notes" tab
    const [filters, setFilters] = useState({
        department: user?.department?._id || user?.department || '',
        degreeType: '',
        course: '',
        year: '',
        semester: ''
    });

    // Fetch courses for filters when filter department/degree changes
    useEffect(() => {
        if (filters.department || filters.degreeType) {
            // Reusing fetchCourses but we might want to store filtered courses separately
            // For simplicity, let's just fetch them into the same courses state or a new one
            // Ideally we should have separate state for 'formCourses' and 'filterCourses'
            // BUT given the complexity, reusing 'courses' state might cause conflict if upload form is open simultaneously
            // However, the upload form is a modal-like view.
            // Let's use a separate state for filter courses to be safe
            fetchFilterCourses(filters.department, filters.degreeType);
        }
    }, [filters.department, filters.degreeType]);

    const [filterCourses, setFilterCourses] = useState([]);

    useEffect(() => {
        fetchMyNotes();
        fetchDepartmentNotes();
        fetchDepartments();
        fetchDegreeTypes();
        // Auto-populate form with user's profile data
        if (user) {
            const deptId = user.department?._id || user.department || '';
            const courseId = user.course?._id || user.course || '';
            setFormData(prev => ({
                ...prev,
                department: deptId,
                course: courseId,
                year: user.year?.toString() || '1',
                semester: user.semester?.toString() || '1'
            }));
            // Fetch courses if department is available
            if (deptId) {
                fetchCourses(deptId);
            }
        }
    }, [user]);

    // Fetch courses when department changes
    useEffect(() => {
        if (formData.department) {
            fetchCourses(formData.department, formData.degreeType);
        } else {
            setCourses([]);
            setFormData(prev => ({ ...prev, course: '' }));
        }
    }, [formData.department]);

    // Fetch courses when degreeType changes (if department is already selected)
    useEffect(() => {
        if (formData.department && formData.degreeType) {
            fetchCourses(formData.department, formData.degreeType);
        }
    }, [formData.degreeType]);

    const fetchMyNotes = async () => {
        try {
            setLoading(true);
            const response = await ApiService.getMyNotes(token);
            setNotes(response.notes || []);
        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartmentNotes = async () => {
        try {
            // Apply current filters
            const query = {};
            if (filters.department) query.department = filters.department;
            if (filters.degreeType) query.degreeType = filters.degreeType;
            if (filters.course) query.course = filters.course;
            if (filters.year) query.year = filters.year;
            if (filters.semester) query.semester = filters.semester;

            // If no filters set, it might fetch all? The backend doesn't enforce 'user.department' on getNotes
            // HOD should primarily see their own department notes by default
            if (!filters.department && user?.department) {
                query.department = user.department._id || user.department;
            }

            const response = await ApiService.getNotes(token, query);
            setAllNotes(response.notes || []);
        } catch (error) {
            console.error('Failed to fetch department notes:', error);
        }
    };

    // Refetch when filters change (debounced effect or just on change)
    useEffect(() => {
        if (activeTab === 'department-notes') {
            fetchDepartmentNotes();
        }
    }, [filters, activeTab]);

    const fetchDepartments = async () => {
        try {
            const response = await ApiService.getDepartments(token);
            setDepartments(response.data || []);
        } catch (error) {
            console.error('Failed to fetch departments:', error);
        }
    };

    const fetchCourses = async (departmentId, degreeTypeId) => {
        try {
            const filters = {};
            if (departmentId) filters.department = departmentId;
            if (degreeTypeId) filters.degreeType = degreeTypeId;

            const response = await ApiService.getCourses(token, filters);
            setCourses(response.data || []);
        } catch (error) {
            console.error('Failed to fetch courses:', error);
        }
    };

    const fetchDegreeTypes = async () => {
        try {
            const response = await ApiService.getDegreeTypes(token);
            setDegreeTypes(response.data || []);
        } catch (error) {
            console.error('Failed to fetch degree types:', error);
        }
    };

    const fetchFilterCourses = async (departmentId, degreeTypeId) => {
        try {
            const query = {};
            if (departmentId) query.department = departmentId;
            if (degreeTypeId) query.degreeType = degreeTypeId;
            const response = await ApiService.getCourses(token, query);
            setFilterCourses(response.data || []);
        } catch (error) {
            console.error('Failed to fetch filter courses:', error);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value,
            // Reset course if department or degree type changes
            ...(name === 'department' || name === 'degreeType' ? { course: '' } : {})
        }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === 'department' || name === 'degreeType') {
            setFormData({ ...formData, [name]: value, course: '' });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleFileChange = (e) => {
        setFormData({ ...formData, file: e.target.files[0] });
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (!formData.file) {
            setMessage({ type: 'error', text: 'Please select a file to upload' });
            return;
        }

        try {
            setLoading(true);
            const uploadData = new FormData();
            uploadData.append('file', formData.file);
            uploadData.append('title', formData.title);
            uploadData.append('description', formData.description);
            uploadData.append('department', formData.department);
            uploadData.append('course', formData.course);
            uploadData.append('year', formData.year);
            uploadData.append('semester', formData.semester);
            uploadData.append('tags', formData.tags);

            await ApiService.uploadNote(token, uploadData);

            setMessage({ type: 'success', text: 'Note uploaded successfully!' });
            setShowUploadForm(false);
            resetForm();
            fetchMyNotes();
            fetchDepartmentNotes();
        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (note) => {
        setEditingNote({
            ...note,
            title: note.title,
            description: note.description || '',
            tags: note.tags?.join(', ') || ''
        });
    };

    const handleUpdate = async () => {
        try {
            setLoading(true);
            await ApiService.updateNote(token, editingNote._id, {
                title: editingNote.title,
                description: editingNote.description,
                tags: editingNote.tags
            });

            setMessage({ type: 'success', text: 'Note updated successfully!' });
            setEditingNote(null);
            fetchMyNotes();
            fetchDepartmentNotes();
        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (noteId) => {
        if (!window.confirm('Are you sure you want to delete this note?')) return;

        try {
            setLoading(true);
            await ApiService.deleteNote(token, noteId);
            setMessage({ type: 'success', text: 'Note deleted successfully!' });
            fetchMyNotes();
            fetchDepartmentNotes();
        } catch (error) {
            setMessage({ type: 'error', text: error.message });
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = (noteId, fileName) => {
        const downloadUrl = `${ApiService.getDownloadNoteUrl(noteId)}?token=${token}`;
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = fileName;
        link.click();
    };

    const resetForm = () => {
        setFormData({
            title: '',
            description: '',
            department: user?.department?._id || user?.department || '',
            degreeType: '',
            course: user?.course?._id || user?.course || '',
            year: user?.year?.toString() || '1',
            semester: user?.semester?.toString() || '1',
            tags: '',
            file: null
        });
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const renderNotesList = (notesList, showUploader = false) => {
        if (notesList.length === 0) {
            return (
                <div className="p-8 text-center text-gray-500">
                    <FileText size={48} className="mx-auto mb-3 text-gray-300" />
                    <p>No notes found.</p>
                </div>
            );
        }

        return (
            <div className="divide-y divide-gray-100">
                {notesList.map(note => (
                    <div key={note._id} className="p-6 hover:bg-gray-50 transition-colors">
                        {editingNote && editingNote._id === note._id ? (
                            <div className="space-y-3">
                                <input
                                    type="text"
                                    value={editingNote.title}
                                    onChange={(e) => setEditingNote({ ...editingNote, title: e.target.value })}
                                    className="w-full p-2 rounded border border-gray-300 font-semibold"
                                />
                                <textarea
                                    value={editingNote.description}
                                    onChange={(e) => setEditingNote({ ...editingNote, description: e.target.value })}
                                    rows="2"
                                    className="w-full p-2 rounded border border-gray-300 text-sm"
                                />
                                <input
                                    type="text"
                                    value={editingNote.tags}
                                    onChange={(e) => setEditingNote({ ...editingNote, tags: e.target.value })}
                                    placeholder="Tags (comma-separated)"
                                    className="w-full p-2 rounded border border-gray-300 text-sm"
                                />
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleUpdate}
                                        className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm flex items-center gap-1"
                                    >
                                        <Save size={14} /> Save
                                    </button>
                                    <button
                                        onClick={() => setEditingNote(null)}
                                        className="bg-gray-200 text-gray-700 px-4 py-1.5 rounded text-sm"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-800 text-lg">{note.title}</h3>
                                        {note.description && (
                                            <p className="text-gray-600 text-sm mt-1">{note.description}</p>
                                        )}
                                    </div>
                                    <div className="flex gap-2 ml-4">
                                        <button
                                            onClick={() => handleDownload(note._id, note.fileName)}
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            title="Download"
                                        >
                                            <Download size={18} />
                                        </button>
                                        {note.uploadedBy?._id === user?._id && (
                                            <>
                                                <button
                                                    onClick={() => handleEdit(note)}
                                                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(note._id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                                    {showUploader && (
                                        <div className="flex items-center gap-1">
                                            <User size={14} />
                                            <span>{note.uploadedBy?.name || 'Unknown'}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-1">
                                        <BookOpen size={14} />
                                        <span>{note.course?.name || 'N/A'}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Calendar size={14} />
                                        <span>Year {note.year}, {note.semester?.toString().startsWith('Semester') ? note.semester : `Semester ${note.semester}`}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <FileText size={14} />
                                        <span>{note.fileName} ({formatFileSize(note.fileSize)})</span>
                                    </div>
                                    <div className="text-gray-400">
                                        Uploaded: {formatDate(note.createdAt)}
                                    </div>
                                </div>

                                {note.tags && note.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {note.tags.map((tag, idx) => (
                                            <span
                                                key={idx}
                                                className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Study Notes</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage study materials for your department</p>
                </div>
                <button
                    onClick={() => setShowUploadForm(!showUploadForm)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                    {showUploadForm ? <X size={18} /> : <Upload size={18} />}
                    {showUploadForm ? 'Cancel' : 'Upload Note'}
                </button>
            </div>

            {message.text && (
                <div className={`p-4 rounded-lg flex items-center gap-2 ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                    }`}>
                    {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    {message.text}
                </div>
            )}

            {showUploadForm && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-gray-800 mb-4">Upload New Note</h2>
                    <form onSubmit={handleUpload} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">File *</label>
                                <input
                                    type="file"
                                    onChange={handleFileChange}
                                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.xls,.xlsx"
                                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                                <select
                                    name="department"
                                    value={formData.department}
                                    onChange={handleInputChange}
                                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    required
                                >
                                    <option value="">Select Department</option>
                                    {departments.map(dept => (
                                        <option key={dept._id} value={dept._id}>
                                            {dept.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Degree Type</label>
                                <select
                                    name="degreeType"
                                    value={formData.degreeType}
                                    onChange={handleInputChange}
                                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                >
                                    <option value="">All Degree Types</option>
                                    {degreeTypes.map(degree => (
                                        <option key={degree._id} value={degree._id}>
                                            {degree.name} ({degree.code})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Course *</label>
                                <select
                                    name="course"
                                    value={formData.course}
                                    onChange={handleInputChange}
                                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    required
                                    disabled={!formData.department || courses.length === 0}
                                >
                                    <option value="">Select Course</option>
                                    {courses.map(course => (
                                        <option key={course._id} value={course._id}>
                                            {course.name} ({course.code})
                                        </option>
                                    ))}
                                </select>
                                {formData.department && courses.length === 0 && (
                                    <p className="text-xs text-gray-500 mt-1">No courses available for this department</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Year *</label>
                                <select
                                    name="year"
                                    value={formData.year}
                                    onChange={handleInputChange}
                                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    required
                                >
                                    <option value="1">Year 1</option>
                                    <option value="2">Year 2</option>
                                    <option value="3">Year 3</option>
                                    <option value="4">Year 4</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Semester *</label>
                                <select
                                    name="semester"
                                    value={formData.semester}
                                    onChange={handleInputChange}
                                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    required
                                >
                                    <option value="1">Semester 1</option>
                                    <option value="2">Semester 2</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                rows="3"
                                className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
                            <input
                                type="text"
                                name="tags"
                                value={formData.tags}
                                onChange={handleInputChange}
                                placeholder="e.g., Chapter 1, Important, Exam"
                                className="w-full p-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            />
                        </div>

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => { setShowUploadForm(false); resetForm(); }}
                                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                            >
                                {loading ? 'Uploading...' : 'Upload Note'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="border-b border-gray-200">
                    <div className="flex">
                        <button
                            onClick={() => setActiveTab('my-notes')}
                            className={`px-6 py-3 font-medium transition-colors ${activeTab === 'my-notes'
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            My Notes ({notes.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('department-notes')}
                            className={`px-6 py-3 font-medium transition-colors ${activeTab === 'department-notes'
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            All Department Notes ({allNotes.length})
                        </button>
                    </div>
                </div>

                {activeTab === 'department-notes' && (
                    <div className="p-4 border-b border-gray-100 bg-gray-50 flex flex-wrap gap-3">
                        <select
                            name="department"
                            value={filters.department}
                            onChange={handleFilterChange}
                            className="p-2 rounded border border-gray-300 text-sm focus:outline-none focus:border-blue-500"
                        >
                            <option value="">All Departments</option>
                            {departments.map(d => (
                                <option key={d._id} value={d._id}>{d.name}</option>
                            ))}
                        </select>

                        <select
                            name="degreeType"
                            value={filters.degreeType}
                            onChange={handleFilterChange}
                            className="p-2 rounded border border-gray-300 text-sm focus:outline-none focus:border-blue-500"
                        >
                            <option value="">All Degree Types</option>
                            {degreeTypes.map(d => (
                                <option key={d._id} value={d._id}>{d.name} ({d.code})</option>
                            ))}
                        </select>

                        <select
                            name="course"
                            value={filters.course}
                            onChange={handleFilterChange}
                            className="p-2 rounded border border-gray-300 text-sm focus:outline-none focus:border-blue-500"
                            disabled={!filters.department && !filters.degreeType}
                        >
                            <option value="">All Courses</option>
                            {filterCourses.map(c => (
                                <option key={c._id} value={c._id}>{c.name}</option>
                            ))}
                        </select>

                        <select
                            name="year"
                            value={filters.year}
                            onChange={handleFilterChange}
                            className="p-2 rounded border border-gray-300 text-sm focus:outline-none focus:border-blue-500"
                        >
                            <option value="">All Years</option>
                            <option value="1">Year 1</option>
                            <option value="2">Year 2</option>
                            <option value="3">Year 3</option>
                            <option value="4">Year 4</option>
                        </select>

                        <select
                            name="semester"
                            value={filters.semester}
                            onChange={handleFilterChange}
                            className="p-2 rounded border border-gray-300 text-sm focus:outline-none focus:border-blue-500"
                        >
                            <option value="">All Semesters</option>
                            <option value="1">Semester 1</option>
                            <option value="2">Semester 2</option>
                        </select>

                        <button
                            onClick={() => setFilters({
                                department: user?.department?._id || user?.department || '',
                                degreeType: '',
                                course: '',
                                year: '',
                                semester: ''
                            })}
                            className="text-sm text-blue-600 hover:text-blue-800 underline ml-auto"
                        >
                            Reset Filters
                        </button>
                    </div>
                )}

                {loading && !showUploadForm ? (
                    <div className="p-8 text-center text-gray-500">Loading...</div>
                ) : activeTab === 'my-notes' ? (
                    renderNotesList(notes, false)
                ) : (
                    renderNotesList(allNotes, true)
                )}
            </div>
        </div>
    );
};

export default StudyNotesHOD;
