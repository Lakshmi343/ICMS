import React, { useState, useEffect } from 'react';
import { Calendar, Bell, MessageSquare, Plus, Clock, AlertCircle, CheckCircle, X, Filter } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const HostelManagement = () => {
    const { user } = useAuth();
    const [token] = useState(localStorage.getItem('token'));
    const [activeTab, setActiveTab] = useState('menu');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Menu state
    const [weeklyMenu, setWeeklyMenu] = useState({});

    // Announcements state
    const [announcements, setAnnouncements] = useState([]);

    // Complaints state
    const [complaints, setComplaints] = useState([]);
    const [showComplaintForm, setShowComplaintForm] = useState(false);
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
        const fetchData = async () => {
            setLoading(true);
            try {
                await Promise.all([
                    fetchWeeklyMenu(),
                    fetchAnnouncements(),
                    fetchComplaints()
                ]);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const fetchWeeklyMenu = async () => {
        try {
            console.log('Fetching weekly menu...');
            const response = await ApiService.get('/hostel/menu'); // No token needed - public endpoint
            console.log('Raw response:', response);
            console.log('Response type:', typeof response);
            console.log('Response keys:', Object.keys(response || {}));

            // Try to access the data directly from response
            let menuData = {};

            // Check if response has the expected structure
            if (response && response.data) {
                console.log('Found response.data:', response.data);
                console.log('response.data type:', typeof response.data);
                console.log('response.data keys:', Object.keys(response.data));

                // If response.data is the menu object directly
                if (typeof response.data === 'object' && !Array.isArray(response.data)) {
                    menuData = response.data;
                    console.log('Using response.data as menuData');
                }
                // If response.data has a nested data property
                else if (response.data.data && typeof response.data.data === 'object') {
                    menuData = response.data.data;
                    console.log('Using response.data.data as menuData');
                }
            }
            // Fallback: maybe response itself is the menu
            else if (response && typeof response === 'object' && !Array.isArray(response)) {
                menuData = response;
                console.log('Using response as menuData');
            }

            console.log('Final menuData:', menuData);
            console.log('Final menuData keys:', Object.keys(menuData));

            setWeeklyMenu(menuData);

            // Force a re-render by updating state again after a tick
            setTimeout(() => {
                setWeeklyMenu({ ...menuData });
                console.log('Forced re-render with menuData:', Object.keys(menuData));
            }, 50);

        } catch (error) {
            console.error('Failed to fetch menu:', error);
            setMessage({ type: 'error', text: 'Failed to fetch menu' });
        }
    };

    const fetchAnnouncements = async () => {
        try {
            console.log('Fetching announcements...');
            const response = await ApiService.get('/hostel/announcements'); // No token needed - public endpoint
            console.log('Announcements response:', response);
            setAnnouncements(response.data || []);
        } catch (error) {
            console.error('Failed to fetch announcements:', error);
        }
    };

    const fetchComplaints = async () => {
        try {
            console.log('Fetching complaints...');
            const response = await ApiService.get('/hostel/complaints', token);
            console.log('Complaints response:', response);
            console.log('Complaints data:', response.data);
            console.log('Complaints count:', response.data?.length || 0);
            setComplaints(response.data || []);
            console.log('Complaints state set with:', response.data?.length || 0, 'items');
        } catch (error) {
            console.error('Failed to fetch complaints:', error);
            setMessage({ type: 'error', text: 'Failed to fetch complaints' });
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
        console.log('Today is:', today);
        console.log('Available menu days:', Object.keys(weeklyMenu));
        console.log('Today\'s menu:', weeklyMenu[today]);
        return weeklyMenu[today] || null;
    };

    return (
        <div className="space-y-6">
            {/* Debug Info */}


            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Hostel Management</h1>
                    <p className="text-gray-500 text-sm mt-1">View menu, announcements, and manage complaints</p>
                </div>
            </div>

            {loading && (
                <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            )}

            {message.text && (
                <div className={`p-4 rounded-lg flex items-center gap-2 ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                    }`}>
                    {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    <span className="font-medium">{message.text}</span>
                </div>
            )}

            {/* Today's Menu Highlight */}
            {getTodayMenu() ? (
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
                    <h3 className="text-xl font-bold mb-4">Today's Menu - {new Date().toLocaleDateString('en-US', { weekday: 'long' })}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <h4 className="font-semibold mb-2">🍳 Breakfast</h4>
                            <p className="text-sm">{getTodayMenu().breakfast || 'Not available'}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">🍽️ Lunch</h4>
                            <p className="text-sm">{getTodayMenu().lunch || 'Not available'}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">🍽️ Dinner</h4>
                            <p className="text-sm">{getTodayMenu().dinner || 'Not available'}</p>
                        </div>
                        {getTodayMenu().snacks && (
                            <div>
                                <h4 className="font-semibold mb-2">🍿 Snacks</h4>
                                <p className="text-sm">{getTodayMenu().snacks}</p>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="bg-gray-100 rounded-xl p-6 text-gray-600">
                    <h3 className="text-xl font-bold mb-4">Today's Menu - {new Date().toLocaleDateString('en-US', { weekday: 'long' })}</h3>
                    <div className="text-center py-4">
                        <Calendar size={48} className="mx-auto mb-3 text-gray-400" />
                        <p className="text-gray-500">Menu not available for today</p>
                    </div>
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
                        Weekly Menu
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
                        My Complaints
                    </button>
                </div>

                <div className="p-6">
                    {/* Menu Tab */}
                    {activeTab === 'menu' && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-800">Weekly Menu</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {days.map(day => {
                                    const menu = weeklyMenu[day];
                                    const isToday = day === new Date().toLocaleDateString('en-US', { weekday: 'long' });
                                    console.log(`Rendering ${day}:`, menu ? 'has menu' : 'no menu');
                                    return (
                                        <div key={day} className={`rounded-lg p-4 ${isToday
                                                ? 'bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-300'
                                                : 'bg-gray-50 border border-gray-200'
                                            }`}>
                                            <div className="flex items-center justify-between mb-3">
                                                <h4 className="font-semibold text-gray-800">
                                                    {day}
                                                    {isToday && <span className="ml-2 text-xs bg-blue-600 text-white px-2 py-1 rounded">Today</span>}
                                                </h4>
                                            </div>
                                            {menu ? (
                                                <div className="space-y-2 text-sm">
                                                    <div className="flex items-start gap-2">
                                                        <span className="text-lg">🍳</span>
                                                        <div>
                                                            <strong>Breakfast:</strong> {menu.breakfast || 'Not available'}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-start gap-2">
                                                        <span className="text-lg">🍽️</span>
                                                        <div>
                                                            <strong>Lunch:</strong> {menu.lunch || 'Not available'}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-start gap-2">
                                                        <span className="text-lg">🍽️</span>
                                                        <div>
                                                            <strong>Dinner:</strong> {menu.dinner || 'Not available'}
                                                        </div>
                                                    </div>
                                                    {menu.snacks && (
                                                        <div className="flex items-start gap-2">
                                                            <span className="text-lg">🍿</span>
                                                            <div>
                                                                <strong>Snacks:</strong> {menu.snacks}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="text-center text-gray-500 py-4">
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
                            <h3 className="text-lg font-semibold text-gray-800">Hostel Announcements</h3>
                            {announcements.length === 0 ? (
                                <div className="text-center py-8">
                                    <Bell size={48} className="mx-auto mb-3 text-gray-300" />
                                    <p className="text-gray-500">No announcements at this time</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {announcements.map(announcement => (
                                        <div key={announcement._id} className={`rounded-lg p-4 ${announcement.priority === 'Urgent'
                                                ? 'bg-red-50 border-2 border-red-200'
                                                : announcement.priority === 'High'
                                                    ? 'bg-orange-50 border border-orange-200'
                                                    : 'bg-white border border-gray-200'
                                            }`}>
                                            <div className="flex items-start gap-3">
                                                <div className={`p-2 rounded-full ${announcement.priority === 'Urgent'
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
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-800">My Complaints</h3>
                                <button
                                    onClick={() => setShowComplaintForm(true)}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                                >
                                    <Plus size={16} />
                                    New Complaint
                                </button>
                            </div>

                            {showComplaintForm && (
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h4 className="font-semibold text-gray-800 mb-3">Register New Complaint</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <select
                                            value={complaintForm.category}
                                            onChange={(e) => setComplaintForm({ ...complaintForm, category: e.target.value })}
                                            className="px-4 py-2 border border-gray-300 rounded-lg"
                                        >
                                            {categories.map(category => (
                                                <option key={category} value={category}>{category}</option>
                                            ))}
                                        </select>
                                        <select
                                            value={complaintForm.priority}
                                            onChange={(e) => setComplaintForm({ ...complaintForm, priority: e.target.value })}
                                            className="px-4 py-2 border border-gray-300 rounded-lg"
                                        >
                                            {priorities.map(priority => (
                                                <option key={priority} value={priority}>{priority}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Room Number (optional)"
                                        value={complaintForm.roomNumber}
                                        onChange={(e) => setComplaintForm({ ...complaintForm, roomNumber: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg mt-4"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Complaint Title"
                                        value={complaintForm.title}
                                        onChange={(e) => setComplaintForm({ ...complaintForm, title: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg mt-4"
                                    />
                                    <textarea
                                        placeholder="Describe your complaint in detail..."
                                        value={complaintForm.description}
                                        onChange={(e) => setComplaintForm({ ...complaintForm, description: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg mt-4"
                                        rows={4}
                                    />
                                    <div className="flex gap-2 mt-4">
                                        <button
                                            onClick={handleComplaintCreate}
                                            disabled={loading}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                        >
                                            Submit Complaint
                                        </button>
                                        <button
                                            onClick={() => setShowComplaintForm(false)}
                                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}

                            {complaints.length === 0 ? (
                                <div className="text-center py-8">
                                    <MessageSquare size={48} className="mx-auto mb-3 text-gray-300" />
                                    <p className="text-gray-500">No complaints registered</p>
                                </div>
                            ) : (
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
                                                    <div className="flex items-center gap-4 text-xs text-gray-500">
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


export default HostelManagement