import React, { useState, useEffect } from 'react';
import { Calendar, Bell, MessageSquare, Plus, Clock, AlertCircle, CheckCircle, X, Filter, Edit2, Trash2, Save, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const AdminHostelMangmeent = () => {
    const { user } = useAuth();
    const [token] = useState(localStorage.getItem('token'));
    const [activeTab, setActiveTab] = useState('menu');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Menu state
    const [weeklyMenu, setWeeklyMenu] = useState({});
    const [editingMenu, setEditingMenu] = useState(false);
    const [menuForm, setMenuForm] = useState({});

    // Announcements state
    const [announcements, setAnnouncements] = useState([]);
    const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);
    const [editingAnnouncement, setEditingAnnouncement] = useState(null);
    const [announcementForm, setAnnouncementForm] = useState({
        title: '',
        message: '',
        type: 'General',
        priority: 'Medium',
        expiresAt: ''
    });

    // Complaints state
    const [complaints, setComplaints] = useState([]);
    const [selectedComplaint, setSelectedComplaint] = useState(null);

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const announcementTypes = ['General', 'Food', 'Maintenance', 'Emergency', 'Holiday'];
    const priorities = ['Low', 'Medium', 'High', 'Urgent'];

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
            setMessage({ type: 'error', text: 'Failed to fetch menu' });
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

    const handleMenuUpdate = async () => {
        try {
            setLoading(true);
            const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];


            for (const day of days) {
                if (menuForm[day]) {
                    await ApiService.put(`/hostel/menu/${day}`, menuForm[day], token);
                }
            }

            setMessage({ type: 'success', text: 'Menu updated successfully' });
            setEditingMenu(false);
            fetchWeeklyMenu();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update menu' });
        } finally {
            setLoading(false);
        }
    };

    const handleAnnouncementSubmit = async () => {
        try {
            setLoading(true);
            if (editingAnnouncement) {
                await ApiService.put(`/hostel/announcements/${editingAnnouncement._id}`, announcementForm, token);
                setMessage({ type: 'success', text: 'Announcement updated successfully' });
            } else {
                await ApiService.post('/hostel/announcements', announcementForm, token);
                setMessage({ type: 'success', text: 'Announcement created successfully' });
            }
            setShowAnnouncementForm(false);
            setEditingAnnouncement(null);
            setAnnouncementForm({
                title: '',
                message: '',
                type: 'General',
                priority: 'Medium',
                expiresAt: ''
            });
            fetchAnnouncements();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to save announcement' });
        } finally {
            setLoading(false);
        }
    };

    const handleAnnouncementDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this announcement?')) {
            try {
                await ApiService.delete(`/hostel/announcements/${id}`, token);
                setMessage({ type: 'success', text: 'Announcement deleted successfully' });
                fetchAnnouncements();
            } catch (error) {
                setMessage({ type: 'error', text: 'Failed to delete announcement' });
            }
        }
    };

    const handleComplaintStatusUpdate = async (complaintId, status, adminNotes = '') => {
        try {
            await ApiService.put(`/hostel/complaints/${complaintId}`, { status, adminNotes }, token);
            setMessage({ type: 'success', text: 'Complaint status updated successfully' });
            fetchComplaints();
            setSelectedComplaint(null);
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update complaint status' });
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

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'Low': return 'bg-gray-100 text-gray-800';
            case 'Medium': return 'bg-yellow-100 text-yellow-800';
            case 'High': return 'bg-orange-100 text-orange-800';
            case 'Urgent': return 'bg-red-100 text-red-800';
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

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Admin Hostel Management</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage menu, announcements, and student complaints</p>
                </div>
            </div>

            {message.text && (
                <div className={`p-4 rounded-lg flex items-center gap-2 ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                    {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    <span className="font-medium">{message.text}</span>
                </div>
            )}

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('menu')}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'menu'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Calendar size={18} className="inline mr-2" />
                        Menu Management
                    </button>
                    <button
                        onClick={() => setActiveTab('announcements')}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'announcements'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Bell size={18} className="inline mr-2" />
                        Announcements
                    </button>
                    <button
                        onClick={() => setActiveTab('complaints')}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'complaints'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <MessageSquare size={18} className="inline mr-2" />
                        Student Complaints
                    </button>
                </div>

                <div className="p-6">
                    {/* Menu Tab */}
                    {activeTab === 'menu' && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Weekly Menu Management</h3>
                                    <p className="text-sm text-gray-500 mt-1">Manage breakfast, lunch, dinner, and snacks for each day</p>
                                </div>
                                {!editingMenu ? (
                                    <button
                                        onClick={() => {
                                            setEditingMenu(true);
                                            setMenuForm(weeklyMenu);
                                        }}
                                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
                                    >
                                        <Plus size={18} />
                                        Add/Edit Menu
                                    </button>
                                ) : (
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleMenuUpdate}
                                            disabled={loading}
                                            className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
                                        >
                                            <Save size={18} />
                                            Save Menu
                                        </button>
                                        <button
                                            onClick={() => {
                                                setEditingMenu(false);
                                                setMenuForm({});
                                            }}
                                            className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {days.map(day => (
                                    <div key={day} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                                        <h4 className="font-semibold text-gray-800 mb-3">{day}</h4>
                                        {editingMenu ? (
                                            <div className="space-y-2">
                                                <input
                                                    type="text"
                                                    placeholder="Breakfast"
                                                    value={menuForm[day]?.breakfast || ''}
                                                    onChange={(e) => setMenuForm({
                                                        ...menuForm,
                                                        [day]: { ...menuForm[day], breakfast: e.target.value }
                                                    })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Lunch"
                                                    value={menuForm[day]?.lunch || ''}
                                                    onChange={(e) => setMenuForm({
                                                        ...menuForm,
                                                        [day]: { ...menuForm[day], lunch: e.target.value }
                                                    })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Dinner"
                                                    value={menuForm[day]?.dinner || ''}
                                                    onChange={(e) => setMenuForm({
                                                        ...menuForm,
                                                        [day]: { ...menuForm[day], dinner: e.target.value }
                                                    })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Snacks (optional)"
                                                    value={menuForm[day]?.snacks || ''}
                                                    onChange={(e) => setMenuForm({
                                                        ...menuForm,
                                                        [day]: { ...menuForm[day], snacks: e.target.value }
                                                    })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                                                />
                                            </div>
                                        ) : (
                                            <div className="space-y-2 text-sm">
                                                <div><strong>Breakfast:</strong> {weeklyMenu[day]?.breakfast || 'Not set'}</div>
                                                <div><strong>Lunch:</strong> {weeklyMenu[day]?.lunch || 'Not set'}</div>
                                                <div><strong>Dinner:</strong> {weeklyMenu[day]?.dinner || 'Not set'}</div>
                                                {weeklyMenu[day]?.snacks && (
                                                    <div><strong>Snacks:</strong> {weeklyMenu[day].snacks}</div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}


                    {activeTab === 'announcements' && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Announcement Management</h3>
                                    <p className="text-sm text-gray-500 mt-1">Create and manage hostel announcements for students</p>
                                </div>
                                <button
                                    onClick={() => setShowAnnouncementForm(true)}
                                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
                                >
                                    <Plus size={18} />
                                    Add Announcement
                                </button>
                            </div>

                            {showAnnouncementForm && (
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h4 className="font-semibold text-gray-800 mb-3">
                                        {editingAnnouncement ? 'Edit Announcement' : 'Create New Announcement'}
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <input
                                            type="text"
                                            placeholder="Announcement Title"
                                            value={announcementForm.title}
                                            onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                                            className="px-4 py-2 border border-gray-300 rounded-lg"
                                        />
                                        <select
                                            value={announcementForm.type}
                                            onChange={(e) => setAnnouncementForm({ ...announcementForm, type: e.target.value })}
                                            className="px-4 py-2 border border-gray-300 rounded-lg"
                                        >
                                            {announcementTypes.map(type => (
                                                <option key={type} value={type}>{type}</option>
                                            ))}
                                        </select>
                                        <select
                                            value={announcementForm.priority}
                                            onChange={(e) => setAnnouncementForm({ ...announcementForm, priority: e.target.value })}
                                            className="px-4 py-2 border border-gray-300 rounded-lg"
                                        >
                                            {priorities.map(priority => (
                                                <option key={priority} value={priority}>{priority}</option>
                                            ))}
                                        </select>
                                        <input
                                            type="datetime-local"
                                            value={announcementForm.expiresAt}
                                            onChange={(e) => setAnnouncementForm({ ...announcementForm, expiresAt: e.target.value })}
                                            min={new Date().toISOString().split('T')[0] + 'T00:00'}
                                            className="px-4 py-2 border border-gray-300 rounded-lg"
                                        />
                                    </div>
                                    <textarea
                                        placeholder="Announcement message..."
                                        value={announcementForm.message}
                                        onChange={(e) => setAnnouncementForm({ ...announcementForm, message: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg mt-4"
                                        rows={4}
                                    />
                                    <div className="flex gap-2 mt-4">
                                        <button
                                            onClick={handleAnnouncementSubmit}
                                            disabled={loading}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                        >
                                            {editingAnnouncement ? 'Update' : 'Create'} Announcement
                                        </button>
                                        <button
                                            onClick={() => {
                                                setShowAnnouncementForm(false);
                                                setEditingAnnouncement(null);
                                                setAnnouncementForm({
                                                    title: '',
                                                    message: '',
                                                    type: 'General',
                                                    priority: 'Medium',
                                                    expiresAt: ''
                                                });
                                            }}
                                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-3">
                                {announcements.map(announcement => (
                                    <div key={announcement._id} className={`rounded-lg p-4 ${announcement.priority === 'Urgent'
                                            ? 'bg-red-50 border-2 border-red-200'
                                            : announcement.priority === 'High'
                                                ? 'bg-orange-50 border border-orange-200'
                                                : 'bg-white border border-gray-200'
                                        }`}>
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h4 className="font-semibold text-gray-800">{announcement.title}</h4>
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(announcement.type)}`}>
                                                        {announcement.type}
                                                    </span>
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(announcement.priority)}`}>
                                                        {announcement.priority}
                                                    </span>
                                                </div>
                                                <p className="text-gray-600 text-sm mb-2">{announcement.message}</p>
                                                <p className="text-xs text-gray-500">
                                                    Posted on {new Date(announcement.createdAt).toLocaleDateString()} at {new Date(announcement.createdAt).toLocaleTimeString()}
                                                    {announcement.expiresAt && ` • Expires ${new Date(announcement.expiresAt).toLocaleDateString()}`}
                                                </p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => {
                                                        setEditingAnnouncement(announcement);
                                                        setAnnouncementForm({
                                                            title: announcement.title,
                                                            message: announcement.message,
                                                            type: announcement.type,
                                                            priority: announcement.priority,
                                                            expiresAt: announcement.expiresAt ? new Date(announcement.expiresAt).toISOString().slice(0, 16) : ''
                                                        });
                                                        setShowAnnouncementForm(true);
                                                    }}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleAnnouncementDelete(announcement._id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Complaints Tab */}
                    {activeTab === 'complaints' && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-800">Student Complaints Management</h3>

                            {selectedComplaint && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <h4 className="font-semibold text-gray-800">Update Complaint Status</h4>
                                        <button
                                            onClick={() => setSelectedComplaint(null)}
                                            className="p-1 hover:bg-blue-100 rounded"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <select
                                            value={selectedComplaint.status}
                                            onChange={(e) => setSelectedComplaint({ ...selectedComplaint, status: e.target.value })}
                                            className="px-4 py-2 border border-gray-300 rounded-lg"
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Resolved">Resolved</option>
                                            <option value="Rejected">Rejected</option>
                                        </select>
                                        <textarea
                                            placeholder="Admin notes (optional)"
                                            value={selectedComplaint.adminNotes || ''}
                                            onChange={(e) => setSelectedComplaint({ ...selectedComplaint, adminNotes: e.target.value })}
                                            className="px-4 py-2 border border-gray-300 rounded-lg"
                                            rows={2}
                                        />
                                    </div>
                                    <button
                                        onClick={() => handleComplaintStatusUpdate(selectedComplaint._id, selectedComplaint.status, selectedComplaint.adminNotes)}
                                        className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                    >
                                        Update Status
                                    </button>
                                </div>
                            )}

                            <div className="space-y-3">
                                {complaints.map(complaint => (
                                    <div key={complaint._id} className="bg-white border border-gray-200 rounded-lg p-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h4 className="font-semibold text-gray-800">{complaint.title}</h4>
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(complaint.status)}`}>
                                                        {complaint.status}
                                                    </span>
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(complaint.priority)}`}>
                                                        {complaint.priority}
                                                    </span>
                                                    <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">
                                                        {complaint.category}
                                                    </span>
                                                </div>
                                                <p className="text-gray-600 text-sm mb-2">{complaint.description}</p>
                                                <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                                                    <span><Users size={12} className="inline mr-1" />{complaint.student?.name || 'Unknown Student'}</span>
                                                    <span>Room: {complaint.roomNumber || 'N/A'}</span>
                                                    <span>Created: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                                                    {complaint.resolvedAt && (
                                                        <span>Resolved: {new Date(complaint.resolvedAt).toLocaleDateString()}</span>
                                                    )}
                                                </div>
                                                {complaint.adminNotes && (
                                                    <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                                                        <strong>Admin Notes:</strong> {complaint.adminNotes}
                                                    </div>
                                                )}
                                            </div>
                                            <button
                                                onClick={() => setSelectedComplaint(complaint)}
                                                className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                                            >
                                                Update Status
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminHostelMangmeent;
