import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, BookOpen, Award, Filter, AlertCircle, CheckCircle } from 'lucide-react';
import ApiService from '../../services/api';

const StudentExams = () => {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [filters, setFilters] = useState({
        semester: '',
        year: '',
        examType: ''
    });

    const token = localStorage.getItem('token');

    const examTypes = ['Internal Exam', 'Semester Exam', 'Midterm', 'Final', 'Practical', 'Viva', 'Assignment', 'External'];
    const semesters = Array.from({ length: 10 }, (_, i) => i + 1);
    const years = Array.from({ length: 4 }, (_, i) => i + 1);

    useEffect(() => {
        fetchExams();
    }, [filters]);

    const fetchExams = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams(
                Object.fromEntries(Object.entries(filters).filter(([_, value]) => value !== ''))
            );

            const response = await ApiService.get(`/exams/student/exams?${queryParams}`, token);
            setExams(response.data || []);
        } catch (error) {
            console.error('Failed to fetch exams:', error);
            setMessage({ type: 'error', text: 'Failed to fetch exams' });
        } finally {
            setLoading(false);
        }
    };

    const getExamTypeColor = (type) => {
        switch (type) {
            case 'Internal Exam': return 'bg-blue-100 text-blue-800';
            case 'Semester Exam': return 'bg-indigo-100 text-indigo-800';
            case 'Midterm': return 'bg-orange-100 text-orange-800';
            case 'Final': return 'bg-red-100 text-red-800';
            case 'Practical': return 'bg-green-100 text-green-800';
            case 'Viva': return 'bg-yellow-100 text-yellow-800';
            case 'Assignment': return 'bg-slate-100 text-slate-800';
            case 'External': return 'bg-purple-100 text-purple-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const isUpcoming = (examDate) => {
        return new Date(examDate) > new Date();
    };

    const isToday = (examDate) => {
        const today = new Date();
        const exam = new Date(examDate);
        return today.toDateString() === exam.toDateString();
    };

    const getDaysUntil = (examDate) => {
        const today = new Date();
        const exam = new Date(examDate);
        const diffTime = exam - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return 'Passed';
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Tomorrow';
        return `${diffDays} days`;
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">My Examinations</h1>
                    <p className="text-gray-500 text-sm mt-1">View your upcoming and scheduled exams</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg p-4 border border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Filter size={16} />
                    Filters
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <select
                        value={filters.semester}
                        onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg"
                    >
                        <option value="">All Semesters</option>
                        {semesters.map(sem => (
                            <option key={sem} value={sem}>Semester {sem}</option>
                        ))}
                    </select>
                    <select
                        value={filters.year}
                        onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg"
                    >
                        <option value="">All Years</option>
                        {years.map(year => (
                            <option key={year} value={year}>Year {year}</option>
                        ))}
                    </select>
                    <select
                        value={filters.examType}
                        onChange={(e) => setFilters({ ...filters, examType: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg"
                    >
                        <option value="">All Types</option>
                        {examTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                    <button
                        onClick={() => setFilters({ semester: '', year: '', examType: '' })}
                        className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                    >
                        Clear Filters
                    </button>
                </div>
            </div>

            {/* Message */}
            {message.text && (
                <div className={`p-4 rounded-lg flex items-center gap-2 ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                    }`}>
                    {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    <span className="font-medium">{message.text}</span>
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            )}

            {/* Exams List */}
            {exams.length === 0 && !loading ? (
                <div className="text-center py-12">
                    <Calendar size={48} className="mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-semibold text-gray-600 mb-2">No Exams Found</h3>
                    <p className="text-gray-500">No exams are scheduled for your selected filters.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {exams.map(exam => {
                        const upcoming = isUpcoming(exam.examDate);
                        const today = isToday(exam.examDate);
                        const daysUntil = getDaysUntil(exam.examDate);

                        return (
                            <div key={exam._id} className={`bg-white rounded-lg p-4 border-2 ${today
                                    ? 'border-blue-300 bg-blue-50'
                                    : upcoming
                                        ? 'border-green-300 bg-green-50'
                                        : 'border-gray-200'
                                }`}>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <h4 className="font-semibold text-gray-800">{exam.title}</h4>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getExamTypeColor(exam.examType)}`}>
                                                {exam.examType}
                                            </span>
                                            {today && (
                                                <span className="px-2 py-1 bg-blue-600 text-white rounded-full text-xs font-medium">
                                                    Today
                                                </span>
                                            )}
                                            {upcoming && !today && (
                                                <span className="px-2 py-1 bg-green-600 text-white rounded-full text-xs font-medium">
                                                    {daysUntil}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-gray-600 text-sm mb-3">{exam.description}</p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <BookOpen size={14} />
                                                <span>{exam.course?.name || 'N/A'}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Calendar size={14} />
                                                <span>{formatDate(exam.examDate)}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Clock size={14} />
                                                <span>{exam.startTime} - {exam.endTime}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <MapPin size={14} />
                                                <span>{exam.venue}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Award size={14} />
                                                <span>{exam.maxMarks} Marks ({exam.passingMarks} Pass)</span>
                                            </div>
                                        </div>
                                        {exam.instructions && (
                                            <div className="mt-3 p-3 bg-blue-50 rounded text-sm">
                                                <strong>Instructions:</strong> {exam.instructions}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default StudentExams;
