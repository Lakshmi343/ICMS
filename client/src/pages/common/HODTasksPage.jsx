import React, { useState, useEffect } from 'react';
import { 
    Clock, 
    Calendar, 
    User, 
    FileText, 
    Send, 
    CheckCircle2, 
    AlertCircle, 
    Loader2, 
    Upload,
    X,
    ExternalLink,
    Filter,
    Search,
    ChevronDown,
    Check
} from 'lucide-react';
import ApiService from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const HODTasksPage = ({ isStudent = false }) => {
    const { token, user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(null);
    const [showSubmitModal, setShowSubmitModal] = useState(null);
    const [submissionData, setSubmissionData] = useState({ content: '', file: null });
    const [statusFilter, setStatusFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const res = await ApiService.getMyTasks(token, isStudent);
            setTasks(res.data || []);
        } catch (error) {
            console.error('Error fetching tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(showSubmitModal._id);
            await ApiService.submitHODTask(token, showSubmitModal._id, submissionData, isStudent);
            setShowSubmitModal(null);
            setSubmissionData({ content: '', file: null });
            fetchTasks();
        } catch (error) {
            alert(error.message || 'Failed to submit task');
        } finally {
            setSubmitting(null);
        }
    };

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             task.description?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusStyles = (status) => {
        switch (status) {
            case 'Completed': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
            case 'Submitted': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
            case 'Rejected': return 'bg-rose-50 text-rose-600 border-rose-100';
            default: return 'bg-amber-50 text-amber-600 border-amber-100';
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
                <p className="text-slate-500 font-bold text-lg animate-pulse">Synchronizing Department Tasks...</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                        <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-100">
                            <Clock className="w-8 h-8" />
                        </div>
                        Official Tasks
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Direct assignments from the Head of Department</p>
                </div>

                <div className="flex bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
                    <button 
                        onClick={() => setStatusFilter('All')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${statusFilter === 'All' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        All
                    </button>
                    <button 
                        onClick={() => setStatusFilter('Pending')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${statusFilter === 'Pending' ? 'bg-amber-500 text-white shadow-lg shadow-amber-100' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Pending
                    </button>
                    <button 
                        onClick={() => setStatusFilter('Submitted')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${statusFilter === 'Submitted' ? 'bg-indigo-400 text-white shadow-lg shadow-indigo-100' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        In Review
                    </button>
                    <button 
                        onClick={() => setStatusFilter('Completed')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${statusFilter === 'Completed' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-100' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Success
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform duration-500"><Clock className="w-32 h-32" /></div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Upcoming Deadline</p>
                    <div className="text-3xl font-black text-slate-900">
                        {tasks.filter(t => t.status === 'Pending').length}
                    </div>
                    <div className="mt-2 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg inline-block">Action Required</div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform duration-500"><Send className="w-32 h-32" /></div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Tasks in Review</p>
                    <div className="text-3xl font-black text-slate-900">
                        {tasks.filter(t => t.status === 'Submitted').length}
                    </div>
                    <div className="mt-2 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg inline-block">HOD Evaluation</div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform duration-500"><CheckCircle2 className="w-32 h-32" /></div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Completion Score</p>
                    <div className="text-3xl font-black text-slate-900">
                        {tasks.filter(t => t.status === 'Completed').length}
                    </div>
                    <div className="mt-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg inline-block">Direct Approval</div>
                </div>
            </div>

            {/* Search & Secondary Filter */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-indigo-600 transition-colors" />
                    <input 
                        type="text" 
                        placeholder="Search tasks by title or content..."
                        className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-[1.5rem] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-sm font-medium"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Task List */}
            {filteredTasks.length === 0 ? (
                <div className="bg-white border-2 border-dashed border-slate-100 rounded-[2.5rem] py-24 text-center">
                    <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-200">
                        <FileText className="w-10 h-10" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900">Queue is Clear</h3>
                    <p className="text-slate-400 font-medium mt-2">No tasks found matching your current filters.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {filteredTasks.map((task) => (
                        <div key={task._id} className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all flex flex-col md:flex-row gap-8 group">
                            <div className="flex-1 space-y-6">
                                <div className="flex flex-wrap items-center gap-3">
                                    <div className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${getStatusStyles(task.status)}`}>
                                        {task.status}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-slate-400 font-black uppercase tracking-tighter">
                                        <Calendar className="w-3.5 h-3.5" />
                                        Due: {new Date(task.dueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{task.title}</h3>
                                    <p className="text-slate-500 mt-2 leading-relaxed font-medium italic truncate-2-lines max-w-3xl">{task.description}</p>
                                </div>

                                <div className="flex flex-wrap items-center gap-6 pt-2">
                                    <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-xl border border-slate-100 pr-4">
                                        <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-black ring-4 ring-indigo-50">
                                            {task.assignedBy?.name?.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest leading-none">From HOD</p>
                                            <p className="text-sm font-bold text-slate-900 leading-tight">{task.assignedBy?.name}</p>
                                        </div>
                                    </div>

                                    {task.attachment?.fileUrl && (
                                        <a 
                                            href={task.attachment.fileUrl} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 p-2 px-4 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all text-xs font-black shadow-sm"
                                        >
                                            <FileText className="w-4 h-4" />
                                            Reference Doc
                                            <ExternalLink className="w-3 h-3" />
                                        </a>
                                    )}
                                </div>

                                {task.status === 'Rejected' && (
                                    <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-4">
                                        <div className="p-2 bg-white rounded-xl shadow-sm"><AlertCircle className="w-5 h-5 text-rose-500" /></div>
                                        <div className="text-sm leading-relaxed">
                                            <span className="font-black text-rose-700 block uppercase text-[10px] tracking-widest mb-1">Revision Requested</span>
                                            <span className="text-rose-600 font-medium">{task.feedback || 'Please review the initial instructions and resubmit the missing components.'}</span>
                                        </div>
                                    </div>
                                )}

                                {task.status === 'Completed' && task.feedback && (
                                    <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start gap-4">
                                        <div className="p-2 bg-white rounded-xl shadow-sm"><CheckCircle2 className="w-5 h-5 text-emerald-500" /></div>
                                        <div className="text-sm leading-relaxed">
                                            <span className="font-black text-emerald-700 block uppercase text-[10px] tracking-widest mb-1">Success Appraisal</span>
                                            <span className="text-emerald-600 font-medium">{task.feedback}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="shrink-0 flex items-center">
                                {task.status === 'Pending' || task.status === 'Rejected' ? (
                                    <button 
                                        onClick={() => setShowSubmitModal(task)}
                                        className="w-full md:w-auto px-8 py-5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 active:scale-95 group/btn"
                                    >
                                        Submit Work
                                        <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                    </button>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 p-8 bg-slate-50 rounded-[2rem] border border-slate-100 min-w-[200px]">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${task.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}`}>
                                            {task.status === 'Completed' ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-6 h-6 animate-pulse" />}
                                        </div>
                                        <p className="text-sm font-black text-slate-800">{task.status === 'Completed' ? 'Verified' : 'Pending Review'}</p>
                                        <p className="text-[10px] text-slate-400 font-bold text-center">
                                            {task.status === 'Completed' ? 'Finalized by HOD' : 'Waiting for approval'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Submission Modal */}
            {showSubmitModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-300">
                        <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-indigo-50/20 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-10 opacity-5 -translate-y-1/2 translate-x-1/2">
                                <Send className="w-48 h-48" />
                            </div>
                            <div className="relative z-10">
                                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Complete Task</h2>
                                <p className="text-slate-500 text-xs uppercase font-black tracking-[0.2em] mt-2 truncate max-w-[300px]">{showSubmitModal.title}</p>
                            </div>
                            <button onClick={() => setShowSubmitModal(null)} className="p-3 hover:bg-white rounded-2xl transition-all shadow-sm relative z-10">
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-10 space-y-8">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Write your notes</label>
                                    <textarea 
                                        required
                                        className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-3xl focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 resize-none text-sm font-medium"
                                        rows="5"
                                        placeholder="Explain the work you have completed..."
                                        value={submissionData.content}
                                        onChange={(e) => setSubmissionData({...submissionData, content: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Evidence / Files (Optional)</label>
                                    <div className="relative group">
                                        <input 
                                            type="file" 
                                            id="task-file-submission-page"
                                            className="hidden"
                                            onChange={(e) => setSubmissionData({...submissionData, file: e.target.files[0]})}
                                        />
                                        <label 
                                            htmlFor="task-file-submission-page"
                                            className="w-full h-20 flex items-center justify-center gap-4 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl cursor-pointer group-hover:bg-indigo-50 group-hover:border-indigo-300 transition-all text-sm font-bold text-slate-500"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform"><Upload className="w-5 h-5 text-indigo-500" /></div>
                                            {submissionData.file ? <span className="text-indigo-600 truncate px-4">{submissionData.file.name}</span> : 'Select files to upload...'}
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <button 
                                type="submit"
                                disabled={submitting}
                                className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-[1.5rem] shadow-2xl shadow-indigo-200 transition-all flex items-center justify-center gap-4 disabled:opacity-50 active:scale-95"
                            >
                                {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <CheckCircle2 className="w-6 h-6" />}
                                {submitting ? 'Handing over work...' : 'Complete & Publish Task'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HODTasksPage;
