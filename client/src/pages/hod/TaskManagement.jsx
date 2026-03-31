import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  User, 
  Filter,
  MoreVertical,
  X,
  FileText,
  Send,
  Users,
  Check,
  ChevronDown,
  Upload,
  ExternalLink,
  MessageSquare
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const TaskManagement = () => {
    const { token } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showFeedbackModal, setShowFeedbackModal] = useState(null);
    const [feedbackText, setFeedbackText] = useState('');
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');
    
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        dueDate: '',
        file: null
    });

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const [tasksRes, usersRes] = await Promise.all([
                ApiService.getHODTasks(token),
                ApiService.getHODDeptUsers(token)
            ]);
            setTasks(tasksRes.data || []);
            setUsers(usersRes.data || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        if (selectedUsers.length === 0) {
            alert('Please select at least one assignee');
            return;
        }
        try {
            setSaving(true);
            await ApiService.assignHODTask(token, {
                ...newTask,
                assignedTo: selectedUsers
            });
            setShowModal(false);
            setNewTask({ title: '', description: '', dueDate: '', file: null });
            setSelectedUsers([]);
            fetchInitialData();
        } catch (error) {
            alert(error.message || 'Failed to create task');
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateStatus = async (taskId, status) => {
        try {
            if ((status === 'Rejected' || status === 'Completed') && !feedbackText && !showFeedbackModal) {
                setShowFeedbackModal({ id: taskId, status });
                return;
            }

            await ApiService.updateHODTaskStatus(token, taskId, { 
                status, 
                feedback: feedbackText 
            });
            setShowFeedbackModal(null);
            setFeedbackText('');
            fetchInitialData();
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const toggleUserSelection = (userId) => {
        setSelectedUsers(prev => 
            prev.includes(userId) 
                ? prev.filter(id => id !== userId) 
                : [...prev, userId]
        );
    };

    const selectAllRole = (role) => {
        const roleUserIds = users.filter(u => u.role === role).map(u => u._id);
        const allAlreadySelected = roleUserIds.every(id => selectedUsers.includes(id));
        
        if (allAlreadySelected) {
            setSelectedUsers(prev => prev.filter(id => !roleUserIds.includes(id)));
        } else {
            setSelectedUsers(prev => [...new Set([...prev, ...roleUserIds])]);
        }
    };

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             task.assignedTo?.name?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === 'All' || task.assignedTo?.role === roleFilter;
        const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
        return matchesSearch && matchesRole && matchesStatus;
    });

    const getStatusStyles = (status) => {
        switch (status) {
            case 'Completed': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
            case 'Submitted': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
            case 'Rejected': return 'bg-rose-50 text-rose-600 border-rose-100';
            default: return 'bg-amber-50 text-amber-600 border-amber-100';
        }
    };

    return (
        <div className="p-6 space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-indigo-100 rounded-xl">
                            <Users className="w-6 h-6 text-indigo-600" />
                        </div>
                        HOD Task Room
                    </h1>
                    <p className="text-slate-500 mt-1">Directly assign tasks to faculty and monitor progress</p>
                </div>
                <button
                    onClick={() => {
                        setShowModal(true);
                        setSelectedUsers([]);
                    }}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-100 font-medium"
                >
                    <Plus className="w-4 h-4" />
                    Assign Task
                </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <div className="p-2 bg-amber-50 rounded-lg"><Clock className="w-5 h-5 text-amber-600" /></div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">To Do</span>
                    </div>
                    <div className="text-3xl font-black text-slate-900">{tasks.filter(t => t.status === 'Pending').length}</div>
                    <div className="text-xs text-slate-500 mt-1">Pending action</div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <div className="p-2 bg-indigo-50 rounded-lg"><Send className="w-5 h-5 text-indigo-600" /></div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">In Review</span>
                    </div>
                    <div className="text-3xl font-black text-slate-900">{tasks.filter(t => t.status === 'Submitted').length}</div>
                    <div className="text-xs text-slate-500 mt-1">Awaiting approval</div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <div className="p-2 bg-emerald-50 rounded-lg"><CheckCircle2 className="w-5 h-5 text-emerald-600" /></div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Done</span>
                    </div>
                    <div className="text-3xl font-black text-slate-900">{tasks.filter(t => t.status === 'Completed').length}</div>
                    <div className="text-xs text-slate-500 mt-1">Closed successfully</div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <div className="p-2 bg-slate-50 rounded-lg"><Users className="w-5 h-5 text-slate-600" /></div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total</span>
                    </div>
                    <div className="text-3xl font-black text-slate-900">{tasks.length}</div>
                    <div className="text-xs text-slate-500 mt-1">Workload distribution</div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Search by task title or name..."
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-4">
                        <select 
                            className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                        >
                            <option value="All">All Assignments</option>
                            <option value="Teacher">Faculty Only</option>
                            <option value="Student">Student Groups</option>
                        </select>
                        <select 
                            className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="Submitted">In Review</option>
                            <option value="Completed">Approved</option>
                            <option value="Rejected">Changes Requested</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Task Grid */}
            {loading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-4">
                    <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-500 font-medium">Synchronizing workspace...</p>
                </div>
            ) : filteredTasks.length === 0 ? (
                <div className="bg-slate-50 rounded-3xl py-20 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-4">
                    <div className="p-4 bg-white rounded-2xl shadow-sm"><Users className="w-8 h-8 text-slate-200" /></div>
                    <div className="text-center">
                        <p className="text-lg font-bold text-slate-900">No active tasks</p>
                        <p className="text-slate-500">Your departmental queue is empty</p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredTasks.map((task) => (
                        <div key={task._id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between group">
                            <div className="space-y-4">
                                <div className="flex items-start justify-between">
                                    <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyles(task.status)}`}>
                                        {task.status}
                                    </div>
                                    <MoreVertical className="w-5 h-5 text-slate-300 cursor-pointer" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">{task.title}</h3>
                                    <p className="text-sm text-slate-500 mt-1 line-clamp-2 min-h-[40px] italic">{task.description || 'No instruction provided'}</p>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                        <div className="w-9 h-9 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-700 font-bold text-xs">
                                            {task.assignedTo?.name?.charAt(0)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-bold text-slate-900 truncate">{task.assignedTo?.name}</div>
                                            <div className="text-[10px] text-slate-400 font-black uppercase tracking-tighter flex items-center gap-1">
                                                <User className="w-2.5 h-2.5" /> {task.assignedTo?.role}
                                            </div>
                                        </div>
                                    </div>

                                    {task.attachment?.fileUrl && (
                                        <a 
                                            href={task.attachment.fileUrl} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 p-2 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600 hover:bg-indigo-100 transition-all text-xs font-bold"
                                        >
                                            <FileText className="w-3.5 h-3.5" />
                                            <span className="truncate">{task.attachment.fileName}</span>
                                            <ExternalLink className="w-3 h-3 shrink-0" />
                                        </a>
                                    )}

                                    <div className="flex items-center justify-between text-xs px-1">
                                        <div className="flex items-center gap-1.5 text-slate-500 font-medium tracking-tight">
                                            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                                            Due: {new Date(task.dueDate).toLocaleDateString()}
                                        </div>
                                        {task.submission?.submittedAt && (
                                            <div className="flex items-center gap-1 text-emerald-600 font-bold">
                                                <Check className="w-3 h-3" /> Submitted {new Date(task.submission.submittedAt).toLocaleDateString()}
                                            </div>
                                        )}
                                    </div>

                                    {/* Submission Details for HOD Review */}
                                    {(task.status === 'Submitted' || task.status === 'Completed' || task.status === 'Rejected') && task.submission?.content && (
                                        <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-2xl space-y-2">
                                            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                                                <MessageSquare className="w-3 h-3" /> Submission Note
                                            </p>
                                            <p className="text-xs text-slate-700 font-medium leading-relaxed line-clamp-3">{task.submission.content}</p>
                                            {task.submission.fileUrl && (
                                                <a 
                                                    href={task.submission.fileUrl} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-2 p-1.5 bg-white border border-indigo-200 rounded-xl text-indigo-600 hover:bg-indigo-50 transition-all text-[10px] font-bold"
                                                >
                                                    <Upload className="w-3 h-3" />
                                                    <span className="truncate">Work: {task.submission.fileName}</span>
                                                    <ExternalLink className="w-2.5 h-2.5 ml-auto" />
                                                </a>
                                            )}
                                        </div>
                                    )}

                                    {/* Feedback Display */}
                                    {task.feedback && (
                                        <div className={`p-3 rounded-2xl border ${task.status === 'Rejected' ? 'bg-rose-50 border-rose-100 text-rose-600' : 'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>
                                            <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-70">
                                                {task.status === 'Rejected' ? 'Revision Reason' : 'Completion Note'}
                                            </p>
                                            <p className="text-xs font-bold leading-tight">{task.feedback}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="mt-6 pt-5 border-t border-slate-100">
                                {task.status === 'Submitted' ? (
                                    <div className="flex gap-2 w-full">
                                        <button 
                                            onClick={() => handleUpdateStatus(task._id, 'Completed')}
                                            className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-50"
                                        >
                                            Approve
                                        </button>
                                        <button 
                                            onClick={() => handleUpdateStatus(task._id, 'Rejected')}
                                            className="flex-1 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-xl transition-all"
                                        >
                                            Request Changes
                                        </button>
                                    </div>
                                ) : task.status === 'Completed' ? (
                                    <div className="flex items-center justify-center p-2.5 bg-emerald-50 text-emerald-700 rounded-xl font-bold text-xs gap-2">
                                        <CheckCircle2 className="w-4 h-4" /> Task Finalized & Closed
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center p-2.5 bg-slate-50 text-slate-400 rounded-xl font-bold text-xs gap-2 border border-slate-100">
                                        <Clock className="w-4 h-4" /> Awaiting Submission
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Task Creation Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-300">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-indigo-50/20">
                            <div>
                                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Create Assignment</h2>
                                <p className="text-slate-500 text-sm mt-0.5">Define work for individuals or groups</p>
                            </div>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white rounded-xl transition-all shadow-sm">
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleCreateTask} className="p-8 space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Title</label>
                                    <input 
                                        required
                                        type="text" 
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300"
                                        placeholder="Weekly Dept Meeting Minutes"
                                        value={newTask.title}
                                        onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Instructions (Optional)</label>
                                    <textarea 
                                        rows="2"
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 resize-none"
                                        placeholder="Add notes for the team..."
                                        value={newTask.description}
                                        onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                                    />
                                </div>
                                
                                <div className="space-y-1.5 relative">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex justify-between">
                                        Assign To 
                                        {selectedUsers.length > 0 && <span className="text-indigo-600 font-black">{selectedUsers.length} Selected</span>}
                                    </label>
                                    
                                    <div 
                                        onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-white transition-all min-h-[56px]"
                                    >
                                        <span className={selectedUsers.length > 0 ? 'text-slate-900 font-bold' : 'text-slate-400 italic'}>
                                            {selectedUsers.length === 0 ? 'Select faculty members...' : `${selectedUsers.length} users chosen`}
                                        </span>
                                        <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isUserDropdownOpen ? 'rotate-180' : ''}`} />
                                    </div>

                                    {isUserDropdownOpen && (
                                        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl z-[70] max-h-60 overflow-y-auto animate-in slide-in-from-top-2">
                                            <div className="p-2 border-b border-slate-100 flex gap-2">
                                                <button 
                                                    type="button"
                                                    onClick={() => selectAllRole('Teacher')}
                                                    className="flex-1 py-1.5 text-[10px] font-black uppercase bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100"
                                                >
                                                    Toggle All Teachers
                                                </button>
                                                <button 
                                                    type="button"
                                                    onClick={() => selectAllRole('Student')}
                                                    className="flex-1 py-1.5 text-[10px] font-black uppercase bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100"
                                                >
                                                    Toggle All Students
                                                </button>
                                            </div>
                                            <div className="p-1">
                                                {users.map(u => (
                                                    <div 
                                                        key={u._id}
                                                        onClick={() => toggleUserSelection(u._id)}
                                                        className={`flex items-center justify-between p-3 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors ${selectedUsers.includes(u._id) ? 'bg-indigo-50/50' : ''}`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[10px] font-black">
                                                                {u.name.charAt(0)}
                                                            </div>
                                                            <div>
                                                                <div className="text-sm font-bold text-slate-900">{u.name}</div>
                                                                <div className="text-[10px] text-slate-400 font-black uppercase">{u.role}</div>
                                                            </div>
                                                        </div>
                                                        {selectedUsers.includes(u._id) && (
                                                            <div className="h-5 w-5 bg-indigo-600 rounded-full flex items-center justify-center">
                                                                <Check className="w-3 h-3 text-white" />
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Deadline</label>
                                    <input 
                                        required
                                        type="date" 
                                        min={new Date().toISOString().split('T')[0]}
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                                        value={newTask.dueDate}
                                        onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Attachment (Optional)</label>
                                    <div className="relative">
                                        <input 
                                            type="file" 
                                            id="hod-task-file"
                                            className="hidden"
                                            onChange={(e) => setNewTask({...newTask, file: e.target.files[0]})}
                                        />
                                        <label 
                                            htmlFor="hod-task-file"
                                            className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3 cursor-pointer hover:bg-white hover:border-indigo-300 transition-all text-sm font-medium text-slate-600"
                                        >
                                            <Upload className="w-4 h-4 text-indigo-500" />
                                            {newTask.file ? <span className="text-indigo-600 font-bold truncate">{newTask.file.name}</span> : 'Upload instruction file...'}
                                        </label>
                                    </div>
                                </div>
                            </div>
                            
                            <button 
                                type="submit"
                                disabled={saving}
                                className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-[1.5rem] shadow-xl shadow-indigo-200 transition-all flex items-center justify-center gap-3 disabled:opacity-50 mt-4 active:scale-95"
                            >
                                {saving ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Send className="w-5 h-5" />}
                                {saving ? 'Assigned Progressively...' : 'Publish Assignments'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Feedback Modal */}
            {showFeedbackModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-300">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-indigo-50/20">
                            <div>
                                <h2 className="text-xl font-black text-slate-900">
                                    {showFeedbackModal.status === 'Completed' ? 'Closing Feedback' : 'Revision Reason'}
                                </h2>
                                <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mt-0.5">Finalize status with comments</p>
                            </div>
                            <button onClick={() => { setShowFeedbackModal(null); setFeedbackText(''); }} className="p-2 hover:bg-white rounded-xl transition-all shadow-sm">
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>
                        <div className="p-8 space-y-6">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Comments / Instructions</label>
                                <textarea 
                                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 resize-none text-sm"
                                    rows="4"
                                    placeholder={showFeedbackModal.status === 'Completed' ? "Great work! Closing the task..." : "Please clarify the points about..."}
                                    value={feedbackText}
                                    onChange={(e) => setFeedbackText(e.target.value)}
                                />
                            </div>
                            <button 
                                onClick={() => handleUpdateStatus(showFeedbackModal.id, showFeedbackModal.status)}
                                className={`w-full py-4.5 text-white font-black rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 active:scale-95 ${
                                    showFeedbackModal.status === 'Completed' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'
                                }`}
                            >
                                <Check className="w-5 h-5" />
                                Confirm {showFeedbackModal.status}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TaskManagement;
