import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Users, Edit2, Trash2, Plus, Filter, BarChart3, BookOpen, Award, AlertCircle, CheckCircle, X, Save, Search, Download, Zap, ChevronRight } from 'lucide-react';
import ApiService from '../../services/api';

const ExamManagement = () => {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [showExamForm, setShowExamForm] = useState(false);
    const [editingExam, setEditingExam] = useState(null);
    const [examForm, setExamForm] = useState({
        title: '',
        description: '',
        examType: 'Internal Exam',
        department: '',
        course: '',
        semester: 1,
        year: 1,
        examDate: '',
        startTime: '',
        endTime: '',
        duration: '',
        venue: '',
        maxMarks: 100,
        passingMarks: 40,
        instructions: '',
        isActive: true
    });
    const [filters, setFilters] = useState({
        department: '',
        course: '',
        semester: '',
        year: '',
        examType: '',
        startDate: '',
        endDate: ''
    });
    const [departments, setDepartments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [stats, setStats] = useState(null);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        pages: 0
    });

    const token = localStorage.getItem('token');

    const examTypes = ['Internal Exam', 'Semester Exam', 'Midterm', 'Final', 'Practical', 'Viva', 'Assignment', 'External'];
    const semesters = Array.from({ length: 10 }, (_, i) => i + 1);
    const years = Array.from({ length: 4 }, (_, i) => i + 1);

    useEffect(() => {
        fetchDepartments();
        fetchCourses();
        fetchExams();
        fetchStats();
    }, []);

    useEffect(() => {
        fetchExams();
    }, [filters, pagination.page]);

    const fetchDepartments = async () => {
        try {
            const response = await ApiService.get('/academic/departments', token);
            setDepartments(response.data || []);
        } catch (error) {
            console.error('Failed to fetch departments:', error);
        }
    };

    const fetchCourses = async () => {
        try {
            const response = await ApiService.get('/academic/courses', token);
            setCourses(response.data || []);
        } catch (error) {
            console.error('Failed to fetch courses:', error);
        }
    };

    const fetchExams = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({
                page: pagination.page,
                limit: pagination.limit,
                ...Object.fromEntries(Object.entries(filters).filter(([_, value]) => value !== ''))
            });

            const response = await ApiService.get(`/exams?${queryParams}`, token);
            setExams(response.data || []);
            setPagination(response.pagination || pagination);
        } catch (error) {
            console.error('Failed to fetch exams:', error);
            setMessage({ type: 'error', text: 'Failed to fetch exams' });
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await ApiService.get('/exams/stats', token);
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        }
    };

    const handleExamSubmit = async () => {
        try {
            setLoading(true);
            
            // Convert semester and year to numbers before submission
            const formData = {
                ...examForm,
                semester: parseInt(examForm.semester) || 1,
                year: parseInt(examForm.year) || 1,
                maxMarks: parseInt(examForm.maxMarks) || 100,
                passingMarks: parseInt(examForm.passingMarks) || 40
            };
            
            if (editingExam) {
                await ApiService.put(`/exams/${editingExam._id}`, formData, token);
                setMessage({ type: 'success', text: 'Exam updated successfully' });
            } else {
                await ApiService.post('/exams', formData, token);
                setMessage({ type: 'success', text: 'Exam created successfully' });
            }

            setShowExamForm(false);
            setEditingExam(null);
            resetExamForm();
            fetchExams();
            fetchStats();
        } catch (error) {
            console.error('Failed to save exam:', error);
            setMessage({ type: 'error', text: 'Failed to save exam' });
        } finally {
            setLoading(false);
        }
    };

    const handleExamDelete = async (examId) => {
        if (!window.confirm('Are you sure you want to delete this exam?')) return;

        try {
            setLoading(true);
            await ApiService.delete(`/exams/${examId}`, token);
            setMessage({ type: 'success', text: 'Exam deleted successfully' });
            fetchExams();
            fetchStats();
        } catch (error) {
            console.error('Failed to delete exam:', error);
            setMessage({ type: 'error', text: 'Failed to delete exam' });
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (exam) => {
        setEditingExam(exam);
        setExamForm({
            title: exam.title,
            description: exam.description,
            examType: exam.examType,
            department: exam.department._id,
            course: exam.course._id,
            semester: exam.semester || 1,
            year: exam.year || 1,
            examDate: new Date(exam.examDate).toISOString().slice(0, 16),
            startTime: exam.startTime,
            endTime: exam.endTime,
            duration: exam.duration,
            venue: exam.venue,
            maxMarks: exam.maxMarks || 100,
            passingMarks: exam.passingMarks || 40,
            instructions: exam.instructions || '',
            isActive: exam.isActive
        });
        setShowExamForm(true);
    };

    const resetExamForm = () => {
        setExamForm({
            title: '',
            description: '',
            examType: 'Internal Exam',
            department: '',
            course: '',
            semester: 1,
            year: 1,
            examDate: '',
            startTime: '',
            endTime: '',
            duration: '',
            venue: '',
            maxMarks: 100,
            passingMarks: 40,
            instructions: '',
            isActive: true
        });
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

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-primary-500/20 backdrop-blur-md rounded-xl border border-primary-500/30">
                            <BookOpen className="text-primary-400" size={24} />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary-400">Academic Administration</span>
                    </div>
                    <h1 className="text-4xl lg:text-5xl font-black tracking-tight mb-2 uppercase">Examination <span className="text-primary-500">Center</span></h1>
                    <p className="text-slate-400 font-medium max-w-xl text-sm leading-relaxed">Precision management for institutional assessments. Schedule, monitor, and finalize academic examinations with a unified control interface.</p>
                </div>

                <div className="relative z-10 flex flex-col sm:flex-row gap-4 w-full lg:w-auto mt-4 lg:mt-0">
                    <button
                        onClick={() => {
                            resetExamForm();
                            setShowExamForm(true);
                            setEditingExam(null);
                        }}
                        className="bg-primary-600 hover:bg-primary-500 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary-600/30 transition-all active:scale-95 flex items-center justify-center gap-3 group"
                    >
                        <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                        New Examination
                    </button>
                    
                </div>

                <div className="absolute top-0 right-0 w-96 h-96 bg-primary-600/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>
            </div>

            {/* Quick Stats */}
            {!loading && stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                            <BookOpen size={80} />
                        </div>
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mb-6 border border-primary-100">
                                <BookOpen size={24} />
                            </div>
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Scheduled</h4>
                            <div className="text-3xl font-black text-slate-800 tracking-tight leading-none mb-1">{stats.totalExams || 0}</div>
                            <div className="text-[10px] font-bold text-green-500 flex items-center gap-1 uppercase tracking-tighter">
                                <span className="bg-green-100 px-1 rounded">+2.5%</span> this semester
                            </div>
                        </div>
                    </div>

                    {stats.examStats?.map((stat, index) => (
                        <div key={index} className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Award size={80} />
                            </div>
                            <div className="relative z-10">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 border ${index % 2 === 0 ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-purple-50 text-purple-600 border-purple-100'
                                    }`}>
                                    <Award size={24} />
                                </div>
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat._id || 'Standard'}</h4>
                                <div className="text-3xl font-black text-slate-800 tracking-tight leading-none mb-1">{stat.count}</div>
                                <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-tighter italic">
                                    Distribution Analysis
                                </div>
                            </div>
                        </div>
                    ))}

                    <div className="bg-primary-700 rounded-[2rem] p-8 text-white shadow-lg shadow-primary-700/20 group relative overflow-hidden flex flex-col justify-center">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Zap size={100} />
                        </div>
                        <div className="relative z-10">
                            <h4 className="text-[10px] font-black text-primary-200 uppercase tracking-widest mb-4 italic">Pro Tip</h4>
                            <div className="text-lg font-bold leading-tight mb-4">Optimize Hall <br />Allotment Logic.</div>
                            <button className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 group-hover:gap-4 transition-all duration-300">
                                Learn More <ChevronRight size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters Section */}
            {/* <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Active Schedules</h2>
                        <p className="text-slate-400 text-xs font-bold italic">Search and filter through your academic examination timeline.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase tracking-widest">Department</label>
                        <select
                            value={filters.department}
                            onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                            className="input-field h-11"
                        >
                            <option value="">All Departments</option>
                            {departments.map(dept => (
                                <option key={dept._id} value={dept._id}>{dept.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase tracking-widest">Course</label>
                        <select
                            value={filters.course}
                            onChange={(e) => setFilters({ ...filters, course: e.target.value })}
                            className="input-field h-11"
                        >
                            <option value="">All Courses</option>
                            {courses.map(course => (
                                <option key={course._id} value={course._id}>{course.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase tracking-widest">Semester</label>
                        <select
                            value={filters.semester}
                            onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
                            className="input-field h-11"
                        >
                            <option value="">All Semesters</option>
                            {semesters.map(sem => (
                                <option key={sem} value={sem}>Semester {sem}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase tracking-widest">Exam Type</label>
                        <select
                            value={filters.examType}
                            onChange={(e) => setFilters({ ...filters, examType: e.target.value })}
                            className="input-field h-11 font-bold text-primary-700"
                        >
                            <option value="">All Types</option>
                            {examTypes.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div> */}

            {/* Message */}
            {message.text && (
                <div className={`p-4 rounded-lg flex items-center gap-2 ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                    }`}>
                    {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    <span className="font-medium">{message.text}</span>
                </div>
            )}

            {/* Exam Form Modal */}
            {showExamForm && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 lg:p-8 animate-fade-in">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl flex flex-col max-h-full animate-scale-up overflow-hidden border border-white/20">
                        {/* Modal Header */}
                        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-primary-700 text-white rounded-xl shadow-lg shadow-primary-700/20">
                                    <BookOpen size={20} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900 leading-tight">
                                        {editingExam ? 'Edit Examination' : 'Schedule New Exam'}
                                    </h3>
                                    <p className="text-slate-500 text-xs font-medium italic mt-0.5">Fill in the details to {editingExam ? 'update the' : 'create a new'} exam schedule.</p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setShowExamForm(false);
                                    setEditingExam(null);
                                    resetExamForm();
                                }}
                                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-all font-black"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-8 overflow-y-auto custom-scrollbar space-y-8">
                            {/* Basic Information */}
                            <section>
                                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                    <div className="w-1 h-1 rounded-full bg-primary-600"></div>
                                    Basic Information
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="md:col-span-2 space-y-1.5">
                                        <label className="text-xs font-bold text-slate-500 ml-1">Exam Title</label>
                                        <div className="relative">
                                            <Edit2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                            <input
                                                type="text"
                                                placeholder="e.g. End Semester Theory Examination"
                                                value={examForm.title}
                                                onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                                                className="input-field pl-11"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-500 ml-1">Examination Type</label>
                                        <select
                                            value={examForm.examType}
                                            onChange={(e) => setExamForm({ ...examForm, examType: e.target.value })}
                                            className="input-field font-bold italic text-primary-700"
                                        >
                                            {examTypes.map(type => (
                                                <option key={type} value={type}>{type}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-500 ml-1">Department</label>
                                        <select
                                            value={examForm.department}
                                            onChange={(e) => setExamForm({ ...examForm, department: e.target.value })}
                                            className="input-field"
                                        >
                                            <option value="">Select Department</option>
                                            {departments.map(dept => (
                                                <option key={dept._id} value={dept._id}>{dept.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </section>

                            <div className="h-px bg-slate-50 w-full"></div>

                            {/* Academic & Venue Info */}
                            <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                        <div className="w-1 h-1 rounded-full bg-primary-600"></div>
                                        Eligibility & Location
                                    </h4>
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-slate-500 ml-1">Semester</label>
                                                <select
                                                    value={examForm.semester}
                                                    onChange={(e) => setExamForm({ ...examForm, semester: parseInt(e.target.value) || 1 })}
                                                    className="input-field"
                                                >
                                                    <option value="">Select Semester</option>
                                                    {semesters.map(sem => (
                                                        <option key={sem} value={sem}>Semester {sem}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-slate-500 ml-1">Academic Year</label>
                                                <select
                                                    value={examForm.year}
                                                    onChange={(e) => setExamForm({ ...examForm, year: parseInt(e.target.value) || 1 })}
                                                    className="input-field"
                                                >
                                                    {years.map(year => (
                                                        <option key={year} value={year}>Year {year}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-500 ml-1">Target Course</label>
                                            <select
                                                value={examForm.course}
                                                onChange={(e) => setExamForm({ ...examForm, course: e.target.value })}
                                                className="input-field"
                                            >
                                                <option value="">Select Course</option>
                                                {courses.map(course => (
                                                    <option key={course._id} value={course._id}>{course.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-500 ml-1">Exam Venue / Terminal</label>
                                            <div className="relative">
                                                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                                <input
                                                    type="text"
                                                    placeholder="e.g. Main Hall - Block C"
                                                    value={examForm.venue}
                                                    onChange={(e) => setExamForm({ ...examForm, venue: e.target.value })}
                                                    className="input-field pl-11 shadow-inner"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6 text-slate-900">
                                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                        <div className="w-1 h-1 rounded-full bg-primary-600"></div>
                                        Schedule Details
                                    </h4>
                                    <div className="space-y-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-500 ml-1 text-slate-900">Exam Date</label>
                                            <div className="relative">
                                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                                <input
                                                    type="datetime-local"
                                                    value={examForm.examDate}
                                                    onChange={(e) => setExamForm({ ...examForm, examDate: e.target.value })}
                                                    min={new Date().toISOString().split('T')[0] + 'T00:00'}
                                                    className="input-field pl-11"
                                                />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-slate-500 ml-1">Start Time</label>
                                                <div className="relative">
                                                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                                    <input
                                                        type="text"
                                                        placeholder="09:00 AM"
                                                        value={examForm.startTime}
                                                        onChange={(e) => setExamForm({ ...examForm, startTime: e.target.value })}
                                                        className="input-field pl-11"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-slate-500 ml-1">End Time</label>
                                                <input
                                                    type="text"
                                                    placeholder="12:00 PM"
                                                    value={examForm.endTime}
                                                    onChange={(e) => setExamForm({ ...examForm, endTime: e.target.value })}
                                                    className="input-field"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-500 ml-1">Total Duration</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. 3 Hours"
                                                value={examForm.duration}
                                                onChange={(e) => setExamForm({ ...examForm, duration: e.target.value })}
                                                className="input-field"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <div className="h-px bg-slate-50 w-full"></div>

                            {/* Marks & Instructions */}
                            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-4 md:border-r border-slate-100 pr-6">
                                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                        <div className="w-1 h-1 rounded-full bg-primary-600"></div>
                                        Grading
                                    </h4>
                                    <div className="space-y-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-500 ml-1">Max Marks</label>
                                            <div className="relative">
                                                <Award className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                                <input
                                                    type="number"
                                                    value={examForm.maxMarks}
                                                    onChange={(e) => setExamForm({ ...examForm, maxMarks: parseInt(e.target.value) })}
                                                    className="input-field pl-11 text-center font-bold"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-500 ml-1">Pass Marks</label>
                                            <input
                                                type="number"
                                                value={examForm.passingMarks}
                                                onChange={(e) => setExamForm({ ...examForm, passingMarks: parseInt(e.target.value) })}
                                                className="input-field text-center font-bold text-green-600"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="md:col-span-2 space-y-4">
                                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                        <div className="w-1 h-1 rounded-full bg-primary-600"></div>
                                        Student Instructions
                                    </h4>
                                    <textarea
                                        placeholder="Add important guidelines, rules, or requirements for students during the examination..."
                                        value={examForm.instructions}
                                        onChange={(e) => setExamForm({ ...examForm, instructions: e.target.value })}
                                        className="input-field min-h-[140px] resize-none py-4 leading-relaxed italic text-slate-600"
                                    />
                                </div>
                            </section>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 rounded-b-3xl">
                            <button
                                onClick={() => {
                                    setShowExamForm(false);
                                    setEditingExam(null);
                                    resetExamForm();
                                }}
                                className="px-6 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-200 transition-all border border-slate-200"
                            >
                                Discard Changes
                            </button>
                            <button
                                onClick={handleExamSubmit}
                                disabled={loading}
                                className="btn-primary min-w-[160px] relative overflow-hidden group"
                            >
                                <span className={`flex items-center gap-2 ${loading ? 'opacity-0' : 'opacity-100'}`}>
                                    {editingExam ? <Save size={18} /> : <CheckCircle size={18} />}
                                    <span>{editingExam ? 'Update Examination' : 'Finalize & Save'}</span>
                                </span>
                                {loading && (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    </div>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            )}

            {/* Exams List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {exams.map(exam => (
                    <div key={exam._id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group relative overflow-hidden flex flex-col">
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-primary-600"></div>

                        <div className="flex items-start justify-between mb-6">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${getExamTypeColor(exam.examType)}`}>
                                        {exam.examType}
                                    </span>
                                    <span className="text-slate-300">•</span>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        ID: {exam._id.toString().slice(-6).toUpperCase()}
                                    </span>
                                </div>
                                <h4 className="text-xl font-black text-slate-800 leading-tight group-hover:text-primary-700 transition-colors uppercase tracking-tight">{exam.title}</h4>
                            </div>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => handleEdit(exam)}
                                    className="p-2.5 bg-slate-50 text-primary-600 hover:bg-primary-600 hover:text-white rounded-xl transition-all shadow-sm"
                                    title="Edit Schedule"
                                >
                                    <Edit2 size={18} />
                                </button>
                                <button
                                    onClick={() => handleExamDelete(exam._id)}
                                    className="p-2.5 bg-slate-50 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm"
                                    title="Cancel/Delete Exam"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-y-4 gap-x-2 mb-6">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
                                    <Calendar size={14} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date</span>
                                    <span className="text-xs font-bold text-slate-700">{formatDate(exam.examDate)}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
                                    <Clock size={14} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Timing</span>
                                    <span className="text-xs font-bold text-slate-700">{exam.startTime} - {exam.endTime}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
                                    <MapPin size={14} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Location</span>
                                    <span className="text-xs font-bold text-slate-700 truncate max-w-[120px]">{exam.venue}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
                                    <Users size={14} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Eligibility</span>
                                    <span className="text-xs font-bold text-slate-700">Year {exam.year}, Sem {exam.semester}</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <BookOpen size={14} className="text-primary-600" />
                                <span className="text-xs font-bold text-slate-600">{exam.course?.name || 'Academic Course'}</span>
                            </div>
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-full">
                                <Award size={14} />
                                <span className="text-[10px] font-black">{exam.maxMarks}</span>
                                <span className="text-[8px] font-bold opacity-60">PTS</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
                <div className="flex justify-center gap-2">
                    <button
                        onClick={() => setPagination({ ...pagination, page: Math.max(1, pagination.page - 1) })}
                        disabled={pagination.page === 1}
                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <span className="px-3 py-1">
                        Page {pagination.page} of {pagination.pages}
                    </span>
                    <button
                        onClick={() => setPagination({ ...pagination, page: Math.min(pagination.pages, pagination.page + 1) })}
                        disabled={pagination.page === pagination.pages}
                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default ExamManagement;

