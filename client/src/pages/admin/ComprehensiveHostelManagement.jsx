

import React, { useState, useEffect } from 'react';
import { Calendar, Bell, MessageSquare, Plus, Edit, Trash2, Save, X, Clock, AlertCircle, CheckCircle, Filter, Utensils, Star, TrendingUp, Users, Home, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const ComprehensiveHostelManagement = () => {
    const { user } = useAuth();
    const [token] = useState(localStorage.getItem('token'));
    const [activeTab, setActiveTab] = useState('menu');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [weeklyMenu, setWeeklyMenu] = useState({});
    const [editingMenu, setEditingMenu] = useState({});
    const [announcements, setAnnouncements] = useState([]);
    const [editingAnnouncement, setEditingAnnouncement] = useState(null);
    const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);
    const [complaints, setComplaints] = useState([]);
    const [complaintFilter, setComplaintFilter] = useState('all');
    const [announcementForm, setAnnouncementForm] = useState({
        title: '',
        message: '',
        type: 'General',
        priority: 'Medium',
        expiresAt: ''
    });

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const announcementTypes = ['General', 'Food', 'Maintenance', 'Emergency', 'Holiday'];
    const priorities = ['Low', 'Medium', 'High', 'Urgent'];
    const complaintStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

    useEffect(() => {
        fetchWeeklyMenu();
        fetchAnnouncements();
        fetchComplaints();
    }, []);

    const fetchWeeklyMenu = async () => {
        try {
            const response = await ApiService.get('/hostel/menu');
            setWeeklyMenu(response.data || {});
        } catch (error) {
            console.error('Failed to fetch menu:', error);
        }
    };

    const fetchAnnouncements = async () => {
        try {
            const response = await ApiService.get('/hostel/announcements');
            setAnnouncements(response.data || []);
        } catch (error) {
            console.error('Failed to fetch announcements:', error);
        }
    };

    const fetchComplaints = async () => {
        try {
            const response = await ApiService.get('/hostel/admin/complaints', token);
            setComplaints(response.data || []);
        } catch (error) {
            console.error('Failed to fetch complaints:', error);
        }
    };

    const handleMenuUpdate = async (day) => {
        try {
            setLoading(true);
            await ApiService.put(`/hostel/menu/${day}`, editingMenu[day], token);
            setMessage({ type: 'success', text: `${day} menu updated successfully` });
            setEditingMenu({ ...editingMenu, [day]: null });
            fetchWeeklyMenu();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update menu' });
        } finally {
            setLoading(false);
        }
    };

    const handleAnnouncementCreate = async () => {
        try {
            setLoading(true);
            await ApiService.post('/hostel/announcements', announcementForm, token);
            setMessage({ type: 'success', text: 'Announcement created successfully' });
            setShowAnnouncementForm(false);
            setAnnouncementForm({
                title: '',
                message: '',
                type: 'General',
                priority: 'Medium',
                expiresAt: ''
            });
            fetchAnnouncements();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to create announcement' });
        } finally {
            setLoading(false);
        }
    };

    const handleAnnouncementUpdate = async (id) => {
        try {
            setLoading(true);
            await ApiService.put(`/hostel/announcements/${id}`, editingAnnouncement, token);
            setMessage({ type: 'success', text: 'Announcement updated successfully' });
            setEditingAnnouncement(null);
            fetchAnnouncements();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update announcement' });
        } finally {
            setLoading(false);
        }
    };

    const handleAnnouncementDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this announcement?')) {
            try {
                setLoading(true);
                await ApiService.delete(`/hostel/announcements/${id}`, token);
                setMessage({ type: 'success', text: 'Announcement deleted successfully' });
                fetchAnnouncements();
            } catch (error) {
                setMessage({ type: 'error', text: 'Failed to delete announcement' });
            } finally {
                setLoading(false);
            }
        }
    };

    const handleComplaintUpdate = async (id, status, adminNotes) => {
        try {
            setLoading(true);
            await ApiService.put(`/hostel/complaints/${id}`, { status, adminNotes }, token);
            setMessage({ type: 'success', text: 'Complaint updated successfully' });
            fetchComplaints();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update complaint' });
        } finally {
            setLoading(false);
        }
    };

    const startEditingMenu = (day) => {
        setEditingMenu({ ...editingMenu, [day]: weeklyMenu[day] });
    };

    const cancelEditingMenu = (day) => {
        setEditingMenu({ ...editingMenu, [day]: null });
    };

    const startEditingAnnouncement = (announcement) => {
        setEditingAnnouncement(announcement);
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'Low': return 'bg-gray-100 text-gray-800';
            case 'Medium': return 'bg-yellow-100 text-yellow-800';
            case 'High': return 'bg-orange-100 text-orange-800';
            case 'Urgent': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return 'bg-yellow-100 text-yellow-800';
            case 'In Progress': return 'bg-blue-100 text-blue-800';
            case 'Resolved': return 'bg-green-100 text-green-800';
            case 'Rejected': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'General': return 'bg-blue-100 text-blue-800';
            case 'Food': return 'bg-orange-100 text-orange-800';
            case 'Maintenance': return 'bg-purple-100 text-purple-800';
            case 'Emergency': return 'bg-red-100 text-red-800';
            case 'Holiday': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getMealIcon = (meal) => {
        const iconMap = {
            breakfast: '🍳',
            lunch: '🥗',
            dinner: '🍽️',
            snacks: '🍿'
        };
        return iconMap[meal] || '🍽️';
    };

    const filteredComplaints = complaintFilter === 'all' 
        ? complaints 
        : complaints.filter(c => c.status === complaintFilter);

    const getStats = () => {
        return {
            totalMenuDays: Object.keys(weeklyMenu).length,
            totalAnnouncements: announcements.length,
            totalComplaints: complaints.length,
            pendingComplaints: complaints.filter(c => c.status === 'Pending').length,
            resolvedComplaints: complaints.filter(c => c.status === 'Resolved').length
        };
    };

    const stats = getStats();

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-6">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Hostel Management</h1>
                            <p className="text-gray-500 text-sm mt-1">Complete hostel administration with menu, announcements & complaints</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-sm text-gray-500">Admin</p>
                                <p className="font-semibold text-gray-900">{user?.name || 'Admin'}</p>
                            </div>
                            <div className="p-3 bg-blue-100 rounded-full">
                                <Settings size={24} className="text-blue-600" />
                            </div>
                        </div>
                    </div>
                </div>

                {message.text && (
                    <div className={`p-4 rounded-lg flex items-center gap-2 mb-6 ${
                        message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                    }`}>
                        {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                        <span className="font-medium">{message.text}</span>
                    </div>
                )}

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Menu Days</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalMenuDays}/7</p>
                            </div>
                            <div className="p-3 bg-orange-100 rounded-full">
                                <Utensils size={24} className="text-orange-600" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Announcements</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalAnnouncements}</p>
                            </div>
                            <div className="p-3 bg-blue-100 rounded-full">
                                <Bell size={24} className="text-blue-600" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Complaints</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalComplaints}</p>
                            </div>
                            <div className="p-3 bg-purple-100 rounded-full">
                                <MessageSquare size={24} className="text-purple-600" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Pending</p>
                                <p className="text-2xl font-bold text-yellow-600">{stats.pendingComplaints}</p>
                            </div>
                            <div className="p-3 bg-yellow-100 rounded-full">
                                <Clock size={24} className="text-yellow-600" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Resolved</p>
                                <p className="text-2xl font-bold text-green-600">{stats.resolvedComplaints}</p>
                            </div>
                            <div className="p-3 bg-green-100 rounded-full">
                                <CheckCircle size={24} className="text-green-600" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                    {/* Tabs */}
                    <div className="flex border-b border-gray-200">
                        <button
                            onClick={() => setActiveTab('menu')}
                            className={`px-6 py-4 font-medium text-sm border-b-2 transition-colors ${
                                activeTab === 'menu'
                                    ? 'border-blue-500 text-blue-600 bg-blue-50'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <Utensils size={18} className="inline mr-2" />
                            Weekly Menu
                        </button>
                        <button
                            onClick={() => setActiveTab('announcements')}
                            className={`px-6 py-4 font-medium text-sm border-b-2 transition-colors ${
                                activeTab === 'announcements'
                                    ? 'border-blue-500 text-blue-600 bg-blue-50'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <Bell size={18} className="inline mr-2" />
                            Announcements
                        </button>
                        <button
                            onClick={() => setActiveTab('complaints')}
                            className={`px-6 py-4 font-medium text-sm border-b-2 transition-colors ${
                                activeTab === 'complaints'
                                    ? 'border-blue-500 text-blue-600 bg-blue-50'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <MessageSquare size={18} className="inline mr-2" />
                            All Complaints
                        </button>
                    </div>

                    <div className="p-6">
                        {/* Menu Tab */}
                        {activeTab === 'menu' && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-semibold text-gray-800">Weekly Menu Management</h3>
                                    <div className="flex items-center gap-2">
                                        <TrendingUp size={20} className="text-blue-600" />
                                        <span className="text-sm text-gray-600">Last updated: {new Date().toLocaleDateString()}</span>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {days.map(day => {
                                        const menu = weeklyMenu[day];
                                        const isEditing = editingMenu[day];
                                        const isToday = day === new Date().toLocaleDateString('en-US', { weekday: 'long' });
                                        return (
                                            <div key={day} className={`rounded-xl p-5 transition-all ${
                                                isToday 
                                                    ? 'bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-300 shadow-lg transform scale-105' 
                                                    : 'bg-gray-50 border border-gray-200 hover:shadow-md'
                                            }`}>
                                                <div className="flex items-center justify-between mb-4">
                                                    <h4 className="font-bold text-gray-800 text-lg">
                                                        {day}
                                                        {isToday && (
                                                            <span className="ml-2 text-xs bg-blue-600 text-white px-2 py-1 rounded-full">Today</span>
                                                        )}
                                                    </h4>
                                                    <div className="flex gap-1">
                                                        {isEditing ? (
                                                            <>
                                                                <button
                                                                    onClick={() => handleMenuUpdate(day)}
                                                                    disabled={loading}
                                                                    className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                                                                    title="Save"
                                                                >
                                                                    <Save size={16} />
                                                                </button>
                                                                <button
                                                                    onClick={() => cancelEditingMenu(day)}
                                                                    className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                                                                    title="Cancel"
                                                                >
                                                                    <X size={16} />
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <button
                                                                onClick={() => startEditingMenu(day)}
                                                                className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                                                                title="Edit"
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                                {isEditing ? (
                                                    <div className="space-y-3">
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-2xl">{getMealIcon('breakfast')}</span>
                                                            <input
                                                                type="text"
                                                                value={isEditing.breakfast || ''}
                                                                onChange={(e) => setEditingMenu({
                                                                    ...editingMenu,
                                                                    [day]: { ...isEditing, breakfast: e.target.value }
                                                                })}
                                                                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                                placeholder="Breakfast"
                                                            />
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-2xl">{getMealIcon('lunch')}</span>
                                                            <input
                                                                type="text"
                                                                value={isEditing.lunch || ''}
                                                                onChange={(e) => setEditingMenu({
                                                                    ...editingMenu,
                                                                    [day]: { ...isEditing, lunch: e.target.value }
                                                                })}
                                                                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                                placeholder="Lunch"
                                                            />
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-2xl">{getMealIcon('dinner')}</span>
                                                            <input
                                                                type="text"
                                                                value={isEditing.dinner || ''}
                                                                onChange={(e) => setEditingMenu({
                                                                    ...editingMenu,
                                                                    [day]: { ...isEditing, dinner: e.target.value }
                                                                })}
                                                                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                                placeholder="Dinner"
                                                            />
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-2xl">{getMealIcon('snacks')}</span>
                                                            <input
                                                                type="text"
                                                                value={isEditing.snacks || ''}
                                                                onChange={(e) => setEditingMenu({
                                                                    ...editingMenu,
                                                                    [day]: { ...isEditing, snacks: e.target.value }
                                                                })}
                                                                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                                placeholder="Snacks (optional)"
                                                            />
                                                        </div>
                                                    </div>
                                                ) : menu ? (
                                                    <div className="space-y-3 text-sm">
                                                        <div className="flex items-start gap-3">
                                                            <span className="text-2xl">{getMealIcon('breakfast')}</span>
                                                            <div>
                                                                <strong className="text-gray-700">Breakfast:</strong> 
                                                                <span className="text-gray-600">{menu.breakfast}</span>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-3">
                                                            <span className="text-2xl">{getMealIcon('lunch')}</span>
                                                            <div>
                                                                <strong className="text-gray-700">Lunch:</strong> 
                                                                <span className="text-gray-600">{menu.lunch}</span>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-3">
                                                            <span className="text-2xl">{getMealIcon('dinner')}</span>
                                                            <div>
                                                                <strong className="text-gray-700">Dinner:</strong> 
                                                                <span className="text-gray-600">{menu.dinner}</span>
                                                            </div>
                                                        </div>
                                                        {menu.snacks && (
                                                            <div className="flex items-start gap-3">
                                                                <span className="text-2xl">{getMealIcon('snacks')}</span>
                                                                <div>
                                                                    <strong className="text-gray-700">Snacks:</strong> 
                                                                    <span className="text-gray-600">{menu.snacks}</span>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="text-center text-gray-500 py-8">
                                                        <Calendar size={40} className="mx-auto mb-3 opacity-50" />
                                                        <p className="font-medium">Menu not set</p>
                                                        <p className="text-sm mt-1">Click edit to add menu</p>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Announcements Tab */}
                        {activeTab === 'announcements' && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-semibold text-gray-800">Announcement Management</h3>
                                    <button
                                        onClick={() => setShowAnnouncementForm(true)}
                                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-lg"
                                    >
                                        <Plus size={18} />
                                        Create Announcement
                                    </button>
                                </div>

                                {showAnnouncementForm && (
                                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                        <div className="bg-white rounded-xl p-8 w-full max-w-lg shadow-2xl">
                                            <div className="flex items-center justify-between mb-6">
                                                <h3 className="text-xl font-bold text-gray-800">Create New Announcement</h3>
                                                <button onClick={() => setShowAnnouncementForm(false)}>
                                                    <X size={24} />
                                                </button>
                                            </div>
                                            <div className="space-y-5">
                                                <input
                                                    type="text"
                                                    placeholder="Announcement Title"
                                                    value={announcementForm.title}
                                                    onChange={(e) => setAnnouncementForm({...announcementForm, title: e.target.value})}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500"
                                                />
                                                <textarea
                                                    placeholder="Announcement Message"
                                                    value={announcementForm.message}
                                                    onChange={(e) => setAnnouncementForm({...announcementForm, message: e.target.value})}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500"
                                                    rows={4}
                                                />
                                                <div className="grid grid-cols-2 gap-4">
                                                    <select
                                                        value={announcementForm.type}
                                                        onChange={(e) => setAnnouncementForm({...announcementForm, type: e.target.value})}
                                                        className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                    >
                                                        {announcementTypes.map(type => (
                                                            <option key={type} value={type}>{type}</option>
                                                        ))}
                                                    </select>
                                                    <select
                                                        value={announcementForm.priority}
                                                        onChange={(e) => setAnnouncementForm({...announcementForm, priority: e.target.value})}
                                                        className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                    >
                                                        {priorities.map(priority => (
                                                            <option key={priority} value={priority}>{priority}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <input
                                                    type="datetime-local"
                                                    placeholder="Expiry Date (optional)"
                                                    value={announcementForm.expiresAt}
                                                    onChange={(e) => setAnnouncementForm({...announcementForm, expiresAt: e.target.value})}
                                                    min={new Date().toISOString().split('T')[0] + 'T00:00'}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                />
                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={handleAnnouncementCreate}
                                                        disabled={loading}
                                                        className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
                                                    >
                                                        {loading ? 'Creating...' : 'Create Announcement'}
                                                    </button>
                                                    <button
                                                        onClick={() => setShowAnnouncementForm(false)}
                                                        className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 font-semibold"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {announcements.length === 0 ? (
                                    <div className="text-center py-16">
                                        <Bell size={64} className="mx-auto mb-4 text-gray-300" />
                                        <p className="text-gray-500 text-lg font-medium">No announcements created yet</p>
                                        <p className="text-sm text-gray-400 mt-2">Click "Create Announcement" to add your first announcement</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {announcements.map(announcement => (
                                            <div key={announcement._id} className={`rounded-xl p-6 transition-all ${
                                                announcement.priority === 'Urgent' 
                                                    ? 'bg-red-50 border-2 border-red-200 shadow-lg' 
                                                    : announcement.priority === 'High'
                                                    ? 'bg-orange-50 border border-orange-200 shadow-md'
                                                    : 'bg-white border border-gray-200 hover:shadow-md'
                                            }`}>
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        {editingAnnouncement?._id === announcement._id ? (
                                                            <div className="space-y-4">
                                                                <input
                                                                    type="text"
                                                                    value={editingAnnouncement.title}
                                                                    onChange={(e) => setEditingAnnouncement({...editingAnnouncement, title: e.target.value})}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                                />
                                                                <textarea
                                                                    value={editingAnnouncement.message}
                                                                    onChange={(e) => setEditingAnnouncement({...editingAnnouncement, message: e.target.value})}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                                    rows={3}
                                                                />
                                                                <div className="grid grid-cols-2 gap-3">
                                                                    <select
                                                                        value={editingAnnouncement.type}
                                                                        onChange={(e) => setEditingAnnouncement({...editingAnnouncement, type: e.target.value})}
                                                                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                                    >
                                                                        {announcementTypes.map(type => (
                                                                            <option key={type} value={type}>{type}</option>
                                                                        ))}
                                                                    </select>
                                                                    <select
                                                                        value={editingAnnouncement.priority}
                                                                        onChange={(e) => setEditingAnnouncement({...editingAnnouncement, priority: e.target.value})}
                                                                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                                    >
                                                                        {priorities.map(priority => (
                                                                            <option key={priority} value={priority}>{priority}</option>
                                                                        ))}
                                                                    </select>
                                                                </div>
                                                                <div className="flex gap-2">
                                                                    <button
                                                                        onClick={() => handleAnnouncementUpdate(announcement._id)}
                                                                        disabled={loading}
                                                                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                                                                    >
                                                                        <Save size={16} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => setEditingAnnouncement(null)}
                                                                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                                                                    >
                                                                        <X size={16} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <div className="flex items-center gap-3 mb-3">
                                                                    <h4 className="font-bold text-gray-800 text-lg">{announcement.title}</h4>
                                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(announcement.priority)}`}>
                                                                        {announcement.priority}
                                                                    </span>
                                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(announcement.type)}`}>
                                                                        {announcement.type}
                                                                    </span>
                                                                </div>
                                                                <p className="text-gray-600 text-base mb-3">{announcement.message}</p>
                                                                <div className="flex items-center gap-6 text-sm text-gray-500">
                                                                    <span>📅 Posted: {new Date(announcement.createdAt).toLocaleDateString()}</span>
                                                                    <span>🕐 {new Date(announcement.createdAt).toLocaleTimeString()}</span>
                                                                    {announcement.expiresAt && (
                                                                        <span>⏰ Expires: {new Date(announcement.expiresAt).toLocaleDateString()}</span>
                                                                    )}
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                    <div className="flex gap-2 ml-4">
                                                        {editingAnnouncement?._id !== announcement._id && (
                                                            <>
                                                                <button
                                                                    onClick={() => startEditingAnnouncement(announcement)}
                                                                    className="p-3 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                                                                    title="Edit"
                                                                >
                                                                    <Edit size={16} />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleAnnouncementDelete(announcement._id)}
                                                                    className="p-3 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                                                                    title="Delete"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Complaints Tab */}
                        {activeTab === 'complaints' && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-semibold text-gray-800">All Complaints Management</h3>
                                    <div className="flex items-center gap-3">
                                        <Filter size={20} className="text-gray-500" />
                                        <select
                                            value={complaintFilter}
                                            onChange={(e) => setComplaintFilter(e.target.value)}
                                            className="px-4 py-2 border border-gray-300 rounded-lg"
                                        >
                                            <option value="all">All Complaints</option>
                                            {complaintStatuses.map(status => (
                                                <option key={status} value={status}>{status}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {filteredComplaints.length === 0 ? (
                                    <div className="text-center py-16">
                                        <MessageSquare size={64} className="mx-auto mb-4 text-gray-300" />
                                        <p className="text-gray-500 text-lg font-medium">
                                            {complaintFilter === 'all' ? 'No complaints registered yet' : `No ${complaintFilter} complaints`}
                                        </p>
                                        <p className="text-sm text-gray-400 mt-2">
                                            {complaintFilter === 'all' ? 'Complaints will appear here when students register them' : 'Try changing the filter to see all complaints'}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {filteredComplaints.map(complaint => (
                                            <div key={complaint._id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-all">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3 mb-3">
                                                            <h4 className="font-bold text-gray-800 text-lg">{complaint.title}</h4>
                                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(complaint.status)}`}>
                                                                {complaint.status}
                                                            </span>
                                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(complaint.priority)}`}>
                                                                {complaint.priority}
                                                            </span>
                                                            <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">
                                                                {complaint.category}
                                                            </span>
                                                        </div>
                                                        <p className="text-gray-600 text-base mb-3">{complaint.description}</p>
                                                        <div className="flex items-center gap-6 text-sm text-gray-500 mb-3">
                                                            <span>👤 {complaint.student?.name || 'Student'}</span>
                                                            <span>📍 Room: {complaint.roomNumber || 'N/A'}</span>
                                                            <span>📅 Created: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                                                            <span>🕐 {new Date(complaint.createdAt).toLocaleTimeString()}</span>
                                                        </div>
                                                        {complaint.adminNotes && (
                                                            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                                                                <strong className="text-blue-800">Admin Notes:</strong> 
                                                                <span className="text-blue-700">{complaint.adminNotes}</span>
                                                            </div>
                                                        )}
                                                        {complaint.status !== 'Resolved' && complaint.status !== 'Rejected' && (
                                                            <div className="mt-4 flex gap-3">
                                                                <select
                                                                    value={complaint.status}
                                                                    onChange={(e) => handleComplaintUpdate(complaint._id, e.target.value, complaint.adminNotes || '')}
                                                                    className="px-3 py-2 border border-gray-300 rounded-lg"
                                                                >
                                                                    <option value={complaint.status}>{complaint.status}</option>
                                                                    <option value="In Progress">In Progress</option>
                                                                    <option value="Resolved">Resolved</option>
                                                                    <option value="Rejected">Rejected</option>
                                                                </select>
                                                                <input
                                                                    type="text"
                                                                    placeholder="Admin notes (optional)"
                                                                    defaultValue={complaint.adminNotes || ''}
                                                                    onBlur={(e) => handleComplaintUpdate(complaint._id, complaint.status, e.target.value)}
                                                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ComprehensiveHostelManagement;
