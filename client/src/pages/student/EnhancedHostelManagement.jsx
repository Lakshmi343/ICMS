import React, { useState, useEffect } from 'react';
import { Calendar, Bell, MessageSquare, Plus, Clock, AlertCircle, CheckCircle, X, Filter, Utensils, Home, Star, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const EnhancedHostelManagement = () => {
    const { user } = useAuth();
    const [token] = useState(localStorage.getItem('token'));
    const [activeTab, setActiveTab] = useState('menu');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // State for different sections
    const [weeklyMenu, setWeeklyMenu] = useState({});
    const [announcements, setAnnouncements] = useState([]);
    const [complaints, setComplaints] = useState([]);
    const [showComplaintForm, setShowComplaintForm] = useState(false);

    // Form state
    const [complaintForm, setComplaintForm] = useState({
        category: 'Food',
        title: '',
        description: '',
        roomNumber: '',
        priority: 'Medium'
    });

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const categories = ['Food', 'Room', 'Cleanliness', 'Facilities', 'Other'];
    const priorities = ['Low', 'Medium', 'High'];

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
            const response = await ApiService.get('/hostel/complaints', token);
            setComplaints(response.data || []);
        } catch (error) {
            console.error('Failed to fetch complaints:', error);
        }
    };

    const handleComplaintCreate = async () => {
        try {
            setLoading(true);
            await ApiService.post('/hostel/complaints', complaintForm, token);
            setMessage({ type: 'success', text: 'Complaint registered successfully' });
            setShowComplaintForm(false);
            setComplaintForm({
                category: 'Food',
                title: '',
                description: '',
                roomNumber: '',
                priority: 'Medium'
            });
            fetchComplaints();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to register complaint' });
        } finally {
            setLoading(false);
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
            case 'High': return 'bg-red-100 text-red-800';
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

    const getTodayMenu = () => {
        const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
        return weeklyMenu[today];
    };

    const getTodayMenuEmoji = (meal) => {
        const emojiMap = {
            breakfast: '🍳',
            lunch: '🍽️',
            dinner: '🍽️',
            snacks: '🍿'
        };
        return emojiMap[meal] || '🍽️';
    };

    const getMealIcon = (meal) => {
        const iconMap = {
            breakfast: '☕',
            lunch: '🥗',
            dinner: '🍽️',
            snacks: '🍿'
        };
        return iconMap[meal] || '🍽️';
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Enhanced Hostel Portal</h1>
                    <p className="text-gray-500 text-sm mt-1">View menu, announcements, and manage complaints</p>
                </div>
            </div>

            {message.text && (
                <div className={`p-4 rounded-lg flex items-center gap-2 ${
                    message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                }`}>
                    {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    <span className="font-medium">{message.text}</span>
                </div>
            )}

            {/* Today's Menu Highlight */}
            {getTodayMenu() && (
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold">Today's Menu - {new Date().toLocaleDateString('en-US', { weekday: 'long' })}</h3>
                        <div className="flex items-center gap-2">
                            <Clock size={20} />
                            <span className="text-sm">Last updated: {new Date().toLocaleTimeString()}</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {getTodayMenu().breakfast && (
                            <div className="text-center">
                                <div className="text-4xl mb-2">{getTodayMenuEmoji('breakfast')}</div>
                                <h4 className="font-semibold mb-2">Breakfast</h4>
                                <p className="text-lg">{getTodayMenu().breakfast}</p>
                                <div className="flex items-center justify-center gap-1 mt-2">
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                </div>
                            </div>
                        )}
                        {getTodayMenu().lunch && (
                            <div className="text-center">
                                <div className="text-4xl mb-2">{getTodayMenuEmoji('lunch')}</div>
                                <h4 className="font-semibold mb-2">Lunch</h4>
                                <p className="text-lg">{getTodayMenu().lunch}</p>
                                <div className="flex items-center justify-center gap-1 mt-2">
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                </div>
                            </div>
                        )}
                        {getTodayMenu().dinner && (
                            <div className="text-center">
                                <div className="text-4xl mb-2">{getTodayMenuEmoji('dinner')}</div>
                                <h4 className="font-semibold mb-2">Dinner</h4>
                                <p className="text-lg">{getTodayMenu().dinner}</p>
                                <div className="flex items-center justify-center gap-1 mt-2">
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                </div>
                            </div>
                        )}
                        {getTodayMenu().snacks && (
                            <div className="text-center">
                                <div className="text-4xl mb-2">{getTodayMenuEmoji('snacks')}</div>
                                <h4 className="font-semibold mb-2">Snacks</h4>
                                <p className="text-lg">{getTodayMenu().snacks}</p>
                                <div className="flex items-center justify-center gap-1 mt-2">
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                    <Star size={16} className="text-yellow-300" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Enhanced Menu Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('menu')}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                            activeTab === 'menu'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <Utensils size={18} className="inline mr-2" />
                        Weekly Menu
                    </button>
                    <button
                        onClick={() => setActiveTab('announcements')}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                            activeTab === 'announcements'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <Bell size={18} className="inline mr-2" />
                        Announcements
                    </button>
                    <button
                        onClick={() => setActiveTab('complaints')}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                            activeTab === 'complaints'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <MessageSquare size={18} className="inline mr-2" />
                        My Complaints
                    </button>
                </div>

                <div className="p-6">
                    {/* Menu Tab */}
                    {activeTab === 'menu' && (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold text-gray-800">Complete Weekly Menu</h3>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={20} className="text-blue-600" />
                                        <span className="text-sm text-gray-600">Last updated: {new Date().toLocaleDateString()}</span>
                                    </div>
                                    <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
                                        <Filter size={16} className="inline mr-2" />
                                        Filter
                                    </button>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {days.map(day => {
                                    const menu = weeklyMenu[day];
                                    const isToday = day === new Date().toLocaleDateString('en-US', { weekday: 'long' });
                                    return (
                                        <div key={day} className={`rounded-lg p-4 ${
                                            isToday 
                                                ? 'bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-300 shadow-lg' 
                                                : 'bg-gray-50 border border-gray-200'
                                        }`}>
                                            <div className="flex items-center justify-between mb-3">
                                                <h4 className="font-semibold text-gray-800">
                                                    {day}
                                                    {isToday && (
                                                        <span className="ml-2 text-xs bg-blue-600 text-white px-2 py-1 rounded-full">Today</span>
                                                    )}
                                                </h4>
                                                <div className="flex items-center gap-2">
                                                    {menu && (
                                                        <div className="flex items-center gap-1">
                                                            <span className="text-2xl">{getMealIcon('breakfast')}</span>
                                                            <span className="text-sm text-gray-600">{menu.breakfast}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            {menu ? (
                                                <div className="space-y-3">
                                                    <div className="flex items-start gap-2">
                                                        <span className="text-2xl">{getMealIcon('lunch')}</span>
                                                        <span className="text-sm text-gray-600">{menu.lunch}</span>
                                                    </div>
                                                    <div className="flex items-start gap-2">
                                                        <span className="text-2xl">{getMealIcon('dinner')}</span>
                                                        <span className="text-sm text-gray-600">{menu.dinner}</span>
                                                    </div>
                                                    {menu.snacks && (
                                                        <div className="flex items-start gap-2">
                                                            <span className="text-2xl">{getMealIcon('snacks')}</span>
                                                            <span className="text-sm text-gray-600">{menu.snacks}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="text-center text-gray-500 py-8">
                                                    <Calendar size={32} className="mx-auto mb-2 opacity-50" />
                                                    <p>Menu not available</p>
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
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-800">Hostel Announcements</h3>
                                <div className="flex items-center gap-2">
                                    <TrendingUp size={20} className="text-blue-600" />
                                    <span className="text-sm text-gray-600">Last updated: {new Date().toLocaleDateString()}</span>
                                </div>
                            </div>
                            {announcements.length === 0 ? (
                                <div className="text-center py-12">
                                    <Bell size={48} className="mx-auto mb-3 text-gray-300" />
                                    <p className="text-gray-500">No announcements at this time</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {announcements.map(announcement => (
                                        <div key={announcement._id} className={`rounded-lg p-4 ${
                                            announcement.priority === 'Urgent' 
                                                ? 'bg-red-50 border-2 border-red-200' 
                                                : announcement.priority === 'High'
                                                ? 'bg-orange-50 border border-orange-200'
                                                : 'bg-white border border-gray-200'
                                        }`}>
                                            <div className="flex items-start gap-3">
                                                <div className={`p-2 rounded-full ${
                                                    announcement.priority === 'Urgent' 
                                                        ? 'bg-red-100' 
                                                        : announcement.priority === 'High'
                                                        ? 'bg-orange-100'
                                                        : 'bg-blue-100'
                                                }`}>
                                                    <Bell size={16} className={
                                                        announcement.priority === 'Urgent' 
                                                            ? 'text-red-600' 
                                                            : announcement.priority === 'High'
                                                            ? 'text-orange-600'
                                                            : 'text-blue-600'
                                                    } />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <h4 className="font-semibold text-gray-800">{announcement.title}</h4>
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(announcement.priority)}`}>
                                                            {announcement.priority}
                                                        </span>
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(announcement.type)}`}>
                                                            {announcement.type}
                                                        </span>
                                                    </div>
                                                    <p className="text-gray-600 text-sm mb-2">{announcement.message}</p>
                                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                                        <span>📅 Posted: {new Date(announcement.createdAt).toLocaleDateString()}</span>
                                                        <span>🕐 {new Date(announcement.createdAt).toLocaleTimeString()}</span>
                                                        {announcement.expiresAt && (
                                                            <span>⏰ Expires: {new Date(announcement.expiresAt).toLocaleDateString()}</span>
                                                        )}
                                                    </div>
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
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-800">My Complaints</h3>
                                <button
                                    onClick={() => setShowComplaintForm(true)}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                                >
                                    <Plus size={16} />
                                    Register New Complaint
                                </button>
                            </div>

                            {showComplaintForm && (
                                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-lg font-semibold text-gray-800">Register New Complaint</h3>
                                            <button onClick={() => setShowComplaintForm(false)}>
                                                <X size={20} />
                                            </button>
                                        </div>
                                        <div className="space-y-4">
                                            <select
                                                value={complaintForm.category}
                                                onChange={(e) => setComplaintForm({...complaintForm, category: e.target.value})}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                            >
                                                {categories.map(category => (
                                                    <option key={category} value={category}>{category}</option>
                                                ))}
                                            </select>
                                            <input
                                                type="text"
                                                placeholder="Room Number (optional)"
                                                value={complaintForm.roomNumber}
                                                onChange={(e) => setComplaintForm({...complaintForm, roomNumber: e.target.value})}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Complaint Title"
                                                value={complaintForm.title}
                                                onChange={(e) => setComplaintForm({...complaintForm, title: e.target.value})}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                            />
                                            <textarea
                                                placeholder="Describe your complaint in detail..."
                                                value={complaintForm.description}
                                                onChange={(e) => setComplaintForm({...complaintForm, description: e.target.value})}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                                rows={4}
                                            />
                                            <select
                                                value={complaintForm.priority}
                                                onChange={(e) => setComplaintForm({...complaintForm, priority: e.target.value})}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                            >
                                                {priorities.map(priority => (
                                                    <option key={priority} value={priority}>{priority}</option>
                                                ))}
                                            </select>
                                            <div className="flex gap-2 mt-4">
                                                <button
                                                    onClick={handleComplaintCreate}
                                                    disabled={loading}
                                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                                >
                                                    {loading ? 'Submitting...' : 'Submit Complaint'}
                                                </button>
                                                <button
                                                    onClick={() => setShowComplaintForm(false)}
                                                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {complaints.length === 0 ? (
                                <div className="text-center py-12">
                                    <MessageSquare size={48} className="mx-auto mb-3 text-gray-300" />
                                    <p className="text-gray-500">No complaints registered</p>
                                    <p className="text-sm text-gray-400 mt-2">Click "Register New Complaint" to report any issues</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {complaints.map(complaint => (
                                        <div key={complaint._id} className="bg-white border border-gray-200 rounded-lg p-4">
                                            <div className="flex items-start justify-between mb-3">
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
                                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                                        <span>📍 Room: {complaint.roomNumber || 'N/A'}</span>
                                                        <span>📅 Created: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                                                        <span>🕐 {new Date(complaint.createdAt).toLocaleTimeString()}</span>
                                                    </div>
                                                    {complaint.adminNotes && (
                                                        <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                                                            <strong>Admin Notes:</strong> {complaint.adminNotes}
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
    );
};

export default EnhancedHostelManagement;
