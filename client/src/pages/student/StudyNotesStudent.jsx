import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
    FileText,
    Download,
    BookOpen,
    Calendar,
    User,
    Search,
    Filter
} from 'lucide-react';

const StudyNotesStudent = () => {
    const { user, token } = useAuth();
    const [notes, setNotes] = useState([]);
    const [filteredNotes, setFilteredNotes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [searchTerm, setSearchTerm] = useState('');
    const [filterYear, setFilterYear] = useState('');
    const [filterSemester, setFilterSemester] = useState('');
    const [downloadingId, setDownloadingId] = useState(null);

    useEffect(() => {
        fetchStudentNotes();
    }, [filterYear, filterSemester]);

    useEffect(() => {
        applyFilters();
    }, [notes, searchTerm]);

    const fetchStudentNotes = async () => {
        try {
            setLoading(true);
            const filters = {};
            if (filterYear) filters.year = filterYear;
            if (filterSemester) filters.semester = filterSemester;

            const response = await ApiService.getStudentNotes(token, filters);
            console.log('Student notes response:', response); // Debug log
            setNotes(response.notes || []);

            // Show debugging information in console
            if (response.studentInfo) {
                console.log('Student Academic Info:', response.studentInfo);
            }

            if (response.message) {
                console.log('Server Message:', response.message);
            }
        } catch (error) {
            console.error('Failed to fetch notes:', error);
            // Show error message to user
            setMessage({
                type: 'error',
                text: `Failed to load study notes: ${error.message}`
            });
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...notes];

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(note =>
                note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                note.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                note.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }

        // Year and Semester filters are now handled by the backend

        setFilteredNotes(filtered);
    };

    const handleDownload = async (noteId, fileName) => {
        try {
            setDownloadingId(noteId);
            const url = ApiService.getDownloadNoteUrl(noteId);
            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.message || 'Download failed');
            }
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(blobUrl);
            setMessage({ type: 'success', text: `"${fileName}" downloaded successfully!` });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } catch (error) {
            setMessage({ type: 'error', text: `Download failed: ${error.message}` });
        } finally {
            setDownloadingId(null);
        }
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

    const groupNotesByCourse = () => {
        const grouped = {};
        filteredNotes.forEach(note => {
            const courseName = note.course?.name || 'Uncategorized';
            if (!grouped[courseName]) {
                grouped[courseName] = [];
            }
            grouped[courseName].push(note);
        });
        return grouped;
    };

    const groupedNotes = groupNotesByCourse();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Study Notes</h1>
                <p className="text-gray-500 text-sm mt-1">
                    Access study materials for {user?.course?.name || 'your course'} - Year {user?.year}, Semester {user?.semester}
                </p>
            </div>

            {message.text && (
                <div className={`p-4 rounded-lg flex items-center gap-2 ${message.type === 'error'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-green-50 text-green-700 border border-green-200'
                    }`}>
                    {message.type === 'error' ? (
                        <FileText size={20} />
                    ) : (
                        <BookOpen size={20} />
                    )}
                    <span>{message.text}</span>
                </div>
            )}

            {/* Search and Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search notes by title, description, or tags..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <select
                            value={filterYear}
                            onChange={(e) => setFilterYear(e.target.value)}
                            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                            <option value="">All Years</option>
                            <option value="1">Year 1</option>
                            <option value="2">Year 2</option>
                            <option value="3">Year 3</option>
                            <option value="4">Year 4</option>
                        </select>
                    </div>

                    <div>
                        <select
                            value={filterSemester}
                            onChange={(e) => setFilterSemester(e.target.value)}
                            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                            <option value="">All Semesters</option>
                            <option value="1">Semester 1</option>
                            <option value="2">Semester 2</option>
                        </select>
                    </div>
                </div>

                {(searchTerm || filterYear || filterSemester) && (
                    <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                        <Filter size={16} />
                        <span>
                            Showing {filteredNotes.length} of {notes.length} notes
                        </span>
                        <button
                            onClick={() => {
                                setSearchTerm('');
                                setFilterYear('');
                                setFilterSemester('');
                            }}
                            className="text-blue-600 hover:text-blue-700 ml-2"
                        >
                            Clear filters
                        </button>
                    </div>
                )}
            </div>

            {/* Notes List */}
            {loading ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
                    Loading notes...
                </div>
            ) : filteredNotes.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
                    <FileText size={48} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-lg font-medium">No study notes available</p>
                    <p className="text-sm mt-1">
                        {notes.length === 0
                            ? 'Your teachers haven\'t uploaded any notes yet.'
                            : 'No notes match your current filters.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.entries(groupedNotes).map(([courseName, courseNotes]) => (
                        <div key={courseName} className="bg-white rounded-xl shadow-sm border border-gray-100">
                            <div className="p-4 border-b border-gray-100 bg-gray-50">
                                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                    <BookOpen size={20} className="text-blue-500" />
                                    {courseName}
                                    <span className="text-sm font-normal text-gray-500 ml-2">
                                        ({courseNotes.length} {courseNotes.length === 1 ? 'note' : 'notes'})
                                    </span>
                                </h2>
                            </div>

                            <div className="divide-y divide-gray-100">
                                {courseNotes.map(note => (
                                    <div key={note._id} className="p-6 hover:bg-gray-50 transition-colors">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-gray-800 text-lg">{note.title}</h3>
                                                {note.description && (
                                                    <p className="text-gray-600 text-sm mt-1">{note.description}</p>
                                                )}
                                            </div>
                                            <button
                                                onClick={() => handleDownload(note._id, note.fileName)}
                                                disabled={downloadingId === note._id}
                                                className="ml-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                                            >
                                                {downloadingId === note._id ? (
                                                    <>
                                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                        Downloading...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Download size={18} />
                                                        Download
                                                    </>
                                                )}
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                                            <div className="flex items-center gap-1">
                                                <User size={14} />
                                                <span>Uploaded by: {note.uploadedBy?.name || 'Unknown'}</span>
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
                                                {formatDate(note.createdAt)}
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
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Stats Summary */}
            {notes.length > 0 && (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                        <div>
                            <div className="text-3xl font-bold text-blue-600">{notes.length}</div>
                            <div className="text-sm text-gray-600 mt-1">Total Notes Available</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold text-indigo-600">
                                {Object.keys(groupNotesByCourse()).length}
                            </div>
                            <div className="text-sm text-gray-600 mt-1">Courses Covered</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold text-purple-600">
                                {notes.filter(n => {
                                    const uploadDate = new Date(n.createdAt);
                                    const weekAgo = new Date();
                                    weekAgo.setDate(weekAgo.getDate() - 7);
                                    return uploadDate > weekAgo;
                                }).length}
                            </div>
                            <div className="text-sm text-gray-600 mt-1">New This Week</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudyNotesStudent;
