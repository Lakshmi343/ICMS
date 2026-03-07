import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
    Bell, Send, Trash2, Plus, X, CheckCircle, AlertCircle,
    Clock, Users, BookOpen, Megaphone, AlertTriangle
} from 'lucide-react';

const Toast = ({ msg, type, onClose }) => (
    <div className={`fixed top-5 right-5 z-[999] flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl text-white text-sm font-medium ${type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
        {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
        {msg}
        <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={16} /></button>
    </div>
);

const priorityConfig = {
    Low: { color: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
    Normal: { color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
    High: { color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
    Urgent: { color: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
};

export default function TeacherNotifications() {
    const { token, user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [toast, setToast] = useState(null);
    const [sending, setSending] = useState(false);

    const [form, setForm] = useState({
        title: '',
        message: '',
        targetType: 'All',
        department: user?.department?._id || user?.department || '',
        course: user?.course?._id || user?.course || '',
        year: '',
        semester: '',
        priority: 'Normal'
    });

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    const loadNotifications = useCallback(async () => {
        try {
            setLoading(true);
            const res = await ApiService.getTeacherNotifications(token);
            setNotifications(res.data || []);
        } catch (e) {
            showToast(e.message, 'error');
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        loadNotifications();
        ApiService.getDepartments(token).then(r => setDepartments(r.data || [])).catch(() => { });
    }, [loadNotifications, token]);

    useEffect(() => {
        if (form.department) {
            ApiService.getCourses(token, { department: form.department }).then(r => setCourses(r.data || []));
        }
    }, [form.department, token]);

    const handleSend = async (e) => {
        e.preventDefault();
        try {
            setSending(true);
            await ApiService.sendTeacherNotification(token, form);
            showToast('Notification sent successfully!');
            setShowForm(false);
            setForm({ title: '', message: '', targetType: 'All', department: '', course: '', year: '', semester: '', priority: 'Normal' });
            loadNotifications();
        } catch (e) {
            showToast(e.message, 'error');
        } finally {
            setSending(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this notification?')) return;
        try {
            await ApiService.deleteTeacherNotification(token, id);
            showToast('Notification deleted');
            loadNotifications();
        } catch (e) {
            showToast(e.message, 'error');
        }
    };

    const targetTypeIcon = (type) => {
        switch (type) {
            case 'All': return <Users size={14} />;
            case 'Department': return <BookOpen size={14} />;
            case 'Course': return <BookOpen size={14} />;
            default: return <Bell size={14} />;
        }
    };

    return (
        <div className="space-y-6">
            {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Bell className="w-7 h-7 text-indigo-600" /> Notifications
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">Send targeted notifications to your students</p>
                </div>
                <button onClick={() => setShowForm(!showForm)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all ${showForm
                        ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg hover:shadow-xl'}`}>
                    {showForm ? <><X size={16} /> Cancel</> : <><Plus size={16} /> Send Notification</>}
                </button>
            </div>

            {/* Send Form */}
            {showForm && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                    <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <Send className="w-5 h-5 text-indigo-600" /> Compose Notification
                    </h2>
                    <form onSubmit={handleSend} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
                                <input type="text" required value={form.title}
                                    onChange={e => setForm({ ...form, title: e.target.value })}
                                    placeholder="e.g., Assignment deadline reminder"
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Target Audience</label>
                                <select value={form.targetType} onChange={e => setForm({ ...form, targetType: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                                    <option value="All">All Students</option>
                                    <option value="Department">By Department</option>
                                    <option value="Course">By Course</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Priority</label>
                                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                                    <option value="Low">Low</option>
                                    <option value="Normal">Normal</option>
                                    <option value="High">High</option>
                                    <option value="Urgent">Urgent</option>
                                </select>
                            </div>

                            {(form.targetType === 'Department' || form.targetType === 'Course') && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Department</label>
                                    <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value, course: '' })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                                        <option value="">All Departments</option>
                                        {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                    </select>
                                </div>
                            )}

                            {form.targetType === 'Course' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Course</label>
                                    <select value={form.course} onChange={e => setForm({ ...form, course: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                                        <option value="">All Courses</option>
                                        {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                    </select>
                                </div>
                            )}

                            {(form.targetType === 'Department' || form.targetType === 'Course') && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Year (Optional)</label>
                                        <select value={form.year} onChange={e => setForm({ ...form, year: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                                            <option value="">All Years</option>
                                            {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Semester (Optional)</label>
                                        <select value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                                            <option value="">All Semesters</option>
                                            {[1, 2].map(s => <option key={s} value={s}>Semester {s}</option>)}
                                        </select>
                                    </div>
                                </>
                            )}

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Message *</label>
                                <textarea required rows={4} value={form.message}
                                    onChange={e => setForm({ ...form, message: e.target.value })}
                                    placeholder="Write your notification message here..."
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none" />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <button type="button" onClick={() => setShowForm(false)}
                                className="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50">Cancel</button>
                            <button type="submit" disabled={sending}
                                className="px-8 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium disabled:opacity-50 shadow-lg flex items-center gap-2">
                                <Send size={16} /> {sending ? 'Sending...' : 'Send Notification'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Notifications List */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 text-base flex items-center gap-2">
                        <Megaphone size={18} className="text-indigo-600" /> Sent Notifications
                        <span className="text-sm font-normal text-gray-400">({notifications.length})</span>
                    </h3>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-gray-400">Loading...</div>
                ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                        <Bell size={48} className="mb-3 opacity-20" />
                        <p className="font-medium">No notifications sent yet</p>
                        <p className="text-sm mt-1">Click "Send Notification" to notify your students</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {notifications.map(notif => {
                            const pConfig = priorityConfig[notif.priority] || priorityConfig.Normal;
                            return (
                                <div key={notif._id} className="p-6 hover:bg-gray-50/50 transition-colors group">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex gap-4 flex-1 min-w-0">
                                            <div className={`w-10 h-10 ${notif.priority === 'Urgent' ? 'bg-red-100' : 'bg-indigo-100'} rounded-xl flex items-center justify-center shrink-0`}>
                                                {notif.priority === 'Urgent'
                                                    ? <AlertTriangle size={18} className="text-red-600" />
                                                    : <Bell size={18} className="text-indigo-600" />
                                                }
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                                    <h4 className="font-semibold text-gray-900 text-sm">{notif.title}</h4>
                                                    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${pConfig.color}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${pConfig.dot}`}></span>
                                                        {notif.priority}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600 line-clamp-2">{notif.message}</p>
                                                <div className="flex flex-wrap gap-3 mt-2.5 text-xs text-gray-400">
                                                    <span className="flex items-center gap-1">
                                                        {targetTypeIcon(notif.targetType)} {notif.targetType} Students
                                                        {notif.department && ` • ${notif.department.name}`}
                                                        {notif.course && ` • ${notif.course.name}`}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock size={10} /> {new Date(notif.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <button onClick={() => handleDelete(notif._id)}
                                            className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all shrink-0">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
