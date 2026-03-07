import React, { useState, useEffect } from 'react';
import { Megaphone, Plus, Trash2, X, CheckCircle, AlertCircle, Clock, Tag, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const TYPE_COLORS = {
    General: 'bg-blue-100 text-blue-700 border-blue-200',
    Academic: 'bg-green-100 text-green-700 border-green-200',
    Placement: 'bg-purple-100 text-purple-700 border-purple-200',
    Hostel: 'bg-orange-100 text-orange-700 border-orange-200',
    Event: 'bg-pink-100 text-pink-700 border-pink-200',
};

const ANNOUNCEMENT_TYPES = ['General', 'Academic', 'Placement', 'Hostel', 'Event'];

const Toast = ({ message, type, onClose }) => (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl shadow-xl text-white text-sm font-medium transition-all ${type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
        {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
        {message}
        <button onClick={onClose} className="ml-2 hover:opacity-75"><X size={16} /></button>
    </div>
);

const AnnouncementManagement = () => {
    const { token } = useAuth();
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [toast, setToast] = useState(null);
    const [filterType, setFilterType] = useState('');

    const [form, setForm] = useState({
        title: '',
        content: '',
        type: 'General',
        targetAll: true,
    });

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    };

    const fetchAnnouncements = async () => {
        try {
            setLoading(true);
            const params = filterType ? `?type=${filterType}` : '';
            const response = await ApiService.get(`/announcements${params}`, token);
            setAnnouncements(response.data || []);
        } catch (err) {
            showToast('Failed to fetch announcements', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchAnnouncements();
    }, [token, filterType]);

    const handleFormChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!form.title.trim() || !form.content.trim()) {
            showToast('Title and content are required', 'error');
            return;
        }
        try {
            setSubmitting(true);
            const payload = {
                title: form.title.trim(),
                content: form.content.trim(),
                type: form.type,
                targetAudience: { all: form.targetAll },
            };
            await ApiService.post('/announcements', payload, token);
            showToast('Announcement created successfully!');
            setShowModal(false);
            setForm({ title: '', content: '', type: 'General', targetAll: true });
            fetchAnnouncements();
        } catch (err) {
            showToast(err?.response?.data?.message || 'Failed to create announcement', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await ApiService.delete(`/announcements/${id}`, token);
            showToast('Announcement deleted successfully!');
            setDeleteConfirm(null);
            fetchAnnouncements();
        } catch (err) {
            showToast('Failed to delete announcement', 'error');
        }
    };

    const filtered = filterType
        ? announcements.filter(a => a.type === filterType)
        : announcements;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Megaphone className="text-orange-500" size={26} />
                        Announcement Management
                    </h1>
                    <p className="text-slate-500 mt-1 text-sm">Create and manage announcements for users across the platform.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200"
                >
                    <Plus size={17} /> New Announcement
                </button>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-wrap gap-2">
                <button
                    onClick={() => setFilterType('')}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${filterType === '' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'}`}
                >
                    All Types
                </button>
                {ANNOUNCEMENT_TYPES.map(t => (
                    <button
                        key={t}
                        onClick={() => setFilterType(t)}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${filterType === t ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'}`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {ANNOUNCEMENT_TYPES.map(t => {
                    const count = announcements.filter(a => a.type === t).length;
                    return (
                        <div key={t} className={`p-4 rounded-xl border text-center ${TYPE_COLORS[t]} bg-opacity-50`}>
                            <div className="text-xl font-bold">{count}</div>
                            <div className="text-xs font-medium mt-0.5">{t}</div>
                        </div>
                    );
                })}
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center">
                    <Megaphone size={40} className="mx-auto mb-3 text-slate-300" />
                    <p className="text-slate-500 font-medium">No announcements found.</p>
                    <p className="text-slate-400 text-sm mt-1">Click "New Announcement" to create one.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filtered.map(ann => (
                        <div key={ann._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col gap-3">
                            <div className="flex items-start justify-between gap-2">
                                <h3 className="font-bold text-slate-800 text-base leading-snug line-clamp-2">{ann.title}</h3>
                                <button
                                    onClick={() => setDeleteConfirm(ann._id)}
                                    className="shrink-0 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Delete"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            <p className="text-sm text-slate-600 line-clamp-3 flex-1">{ann.content}</p>
                            <div className="flex flex-wrap items-center gap-2 mt-auto pt-3 border-t border-slate-50">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${TYPE_COLORS[ann.type] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                    <Tag size={10} /> {ann.type}
                                </span>
                                {ann.targetAudience?.all && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                                        <Users size={10} /> All Users
                                    </span>
                                )}
                                <span className="ml-auto flex items-center gap-1 text-xs text-slate-400">
                                    <Clock size={11} />
                                    {new Date(ann.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </span>
                            </div>
                            {ann.postedBy && (
                                <div className="text-xs text-slate-400">
                                    Posted by <span className="font-medium text-slate-600">{ann.postedBy.name}</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

           
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-5">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <Megaphone className="text-orange-500" size={20} />
                                New Announcement
                            </h2>
                            <button onClick={() => setShowModal(false)} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Title *</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={form.title}
                                    onChange={handleFormChange}
                                    placeholder="Enter announcement title..."
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Content *</label>
                                <textarea
                                    name="content"
                                    value={form.content}
                                    onChange={handleFormChange}
                                    placeholder="Enter the announcement content..."
                                    rows={4}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Type</label>
                                <select
                                    name="type"
                                    value={form.type}
                                    onChange={handleFormChange}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
                                >
                                    {ANNOUNCEMENT_TYPES.map(t => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center gap-3 p-3.5 bg-slate-50 rounded-xl">
                                <input
                                    type="checkbox"
                                    id="targetAll"
                                    name="targetAll"
                                    checked={form.targetAll}
                                    onChange={handleFormChange}
                                    className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                                />
                                <label htmlFor="targetAll" className="text-sm text-slate-700 font-medium cursor-pointer">
                                    Broadcast to All Users
                                    <span className="block text-xs text-slate-400 font-normal">Visible to everyone on the platform</span>
                                </label>
                            </div>

                            <div className="flex gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                                >
                                    {submitting ? 'Publishing...' : 'Publish Announcement'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            
            {deleteConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center space-y-4">
                        <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto">
                            <Trash2 className="text-red-500" size={24} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">Delete Announcement?</h3>
                        <p className="text-sm text-slate-500">This action cannot be undone. The announcement will be permanently removed.</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeleteConfirm(null)}
                                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleDelete(deleteConfirm)}
                                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default AnnouncementManagement;
