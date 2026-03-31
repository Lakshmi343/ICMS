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
    ArrowRight
} from 'lucide-react';
import ApiService from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const PendingTasks = ({ isStudent = false }) => {
    const { token } = useAuth();
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(null);
    const [showSubmitModal, setShowSubmitModal] = useState(null);
    const [submissionData, setSubmissionData] = useState({ content: '', file: null });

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

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <p className="text-slate-500 text-sm font-medium">Fetching your tasks...</p>
            </div>
        );
    }

    const pendingTasks = tasks.filter(t => t.status === 'Pending' || t.status === 'Rejected');

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-amber-500" />
                        Tasks from HOD
                    </h3>
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                        {pendingTasks.length} Pending
                    </span>
                </div>
                <button 
                    onClick={() => navigate(isStudent ? '/student/tasks' : '/teacher/tasks')}
                    className="text-xs font-black text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-all"
                >
                    View All <ArrowRight className="w-3.5 h-3.5" />
                </button>
            </div>

            {pendingTasks.length === 0 ? (
                <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl py-8 text-center">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-50" />
                    <p className="text-slate-500 text-sm">You're all caught up!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {pendingTasks.map((task) => (
                        <div key={task._id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
                            <div className="flex items-start justify-between gap-4">
                                <div className="space-y-2 flex-1">
                                    <h4 className="font-bold text-slate-900">{task.title}</h4>
                                    <p className="text-sm text-slate-500 line-clamp-2 italic">{task.description}</p>
                                    
                                    {task.attachment?.fileUrl && (
                                        <a 
                                            href={task.attachment.fileUrl} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 p-2 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600 hover:bg-indigo-100 transition-all text-xs font-bold mt-1"
                                        >
                                            <FileText className="w-3.5 h-3.5" />
                                            <span className="truncate max-w-[200px]">Reference: {task.attachment.fileName}</span>
                                            <ExternalLink className="w-3 h-3 shrink-0" />
                                        </a>
                                    )}

                                    <div className="flex flex-wrap gap-4 pt-2">
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                                            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                                            Due: <span className="text-slate-900">{new Date(task.dueDate).toLocaleDateString()}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                                            <User className="w-3.5 h-3.5 text-indigo-400" />
                                            From: <span className="text-slate-900">{task.assignedBy?.name || 'HOD'}</span>
                                        </div>
                                    </div>
                                    {task.status === 'Rejected' && (
                                        <div className="mt-2 p-2.5 bg-rose-50 border border-rose-100 rounded-lg flex items-start gap-2">
                                            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                                            <div className="text-xs">
                                                <span className="font-bold text-rose-700">Revision Required: </span>
                                                <span className="text-rose-600">{task.feedback || 'Please review instructions and resubmit.'}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <button 
                                    onClick={() => setShowSubmitModal(task)}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-indigo-100 flex items-center gap-2 shrink-0 active:scale-95"
                                >
                                    <Send className="w-3.5 h-3.5" />
                                    Submit Work
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Submission Modal */}
            {showSubmitModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-300">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-indigo-50/20">
                            <div>
                                <h2 className="text-xl font-black text-slate-900">Task Submission</h2>
                                <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mt-0.5 truncate max-w-[250px]">{showSubmitModal.title}</p>
                            </div>
                            <button onClick={() => setShowSubmitModal(null)} className="p-2 hover:bg-white rounded-xl transition-all shadow-sm">
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Submission Notes</label>
                                    <textarea 
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 resize-none text-sm"
                                        rows="4"
                                        placeholder="Add any comments about your work..."
                                        value={submissionData.content}
                                        onChange={(e) => setSubmissionData({...submissionData, content: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Attachment (Optional)</label>
                                    <div className="relative">
                                        <input 
                                            type="file" 
                                            id="task-file-submission"
                                            className="hidden"
                                            onChange={(e) => setSubmissionData({...submissionData, file: e.target.files[0]})}
                                        />
                                        <label 
                                            htmlFor="task-file-submission"
                                            className="w-full h-14 flex items-center justify-center gap-3 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer hover:bg-indigo-50 hover:border-indigo-300 transition-all text-xs font-bold text-slate-500"
                                        >
                                            <Upload className="w-4 h-4 text-indigo-500" />
                                            {submissionData.file ? <span className="text-indigo-600 truncate px-4">{submissionData.file.name}</span> : 'Upload work file...'}
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <button 
                                type="submit"
                                disabled={submitting}
                                className="w-full py-4.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl shadow-xl shadow-indigo-200 transition-all flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95"
                            >
                                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                                {submitting ? 'Submitting Work...' : 'Complete Task'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PendingTasks;
