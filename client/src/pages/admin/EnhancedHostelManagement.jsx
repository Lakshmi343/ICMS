import React, { useState, useEffect } from 'react';
import { Calendar, Bell, MessageSquare, Plus, Home, Utensils, Bed, Settings, Users, AlertCircle, CheckCircle, X, Filter, Edit, Trash2, Eye, Clock, TrendingUp, Building } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const EnhancedHostelManagement = () => {
    const { user } = useAuth();
    const [token] = useState(localStorage.getItem('token'));
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // State for different sections
    const [dashboardStats, setDashboardStats] = useState({});
    const [facilities, setFacilities] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [messMenuItems, setMessMenuItems] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [complaints, setComplaints] = useState([]);

    // Form states
    const [showFacilityForm, setShowFacilityForm] = useState(false);
    const [showRoomForm, setShowRoomForm] = useState(false);
    const [showMessItemForm, setShowMessItemForm] = useState(false);
    const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);

    const [facilityForm, setFacilityForm] = useState({
        name: '',
        type: 'Common Area',
        description: '',
        location: '',
        capacity: '',
        images: [],
        rules: ''
    });

    const [roomForm, setRoomForm] = useState({
        roomNumber: '',
        floor: '',
        block: '',
        roomType: 'Single',
        capacity: '',
        rentPerMonth: '',
        amenities: [],
        facilities: [],
        images: [],
        rules: '',
        notes: ''
    });

    const [messItemForm, setMessItemForm] = useState({
        name: '',
        category: 'Breakfast',
        description: '',
        price: '',
        availableDays: [],
        availableTimeSlots: [],
        allergens: [],
        nutritionalInfo: {
            calories: '',
            protein: '',
            carbs: '',
            fat: ''
        },
        image: ''
    });

    const [announcementForm, setAnnouncementForm] = useState({
        title: '',
        message: '',
        type: 'General',
        priority: 'Medium',
        expiresAt: ''
    });

    useEffect(() => {
        fetchDashboardStats();
        fetchFacilities();
        fetchRooms();
        fetchMessMenuItems();
        fetchAnnouncements();
        fetchComplaints();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            const response = await ApiService.get('/hostel/dashboard', token);
            setDashboardStats(response.data || {});
        } catch (error) {
            console.error('Failed to fetch dashboard stats:', error);
        }
    };

    const fetchFacilities = async () => {
        try {
            const response = await ApiService.get('/hostel/facilities', token);
            setFacilities(response.data || []);
        } catch (error) {
            console.error('Failed to fetch facilities:', error);
        }
    };

    const fetchRooms = async () => {
        try {
            const response = await ApiService.get('/hostel/rooms', token);
            setRooms(response.data || []);
        } catch (error) {
            console.error('Failed to fetch rooms:', error);
        }
    };

    const fetchMessMenuItems = async () => {
        try {
            const response = await ApiService.get('/hostel/mess-menu-items', token);
            setMessMenuItems(response.data || []);
        } catch (error) {
            console.error('Failed to fetch mess menu items:', error);
        }
    };

    const fetchAnnouncements = async () => {
        try {
            const response = await ApiService.get('/hostel/announcements', token);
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

    const handleFacilityCreate = async () => {
        try {
            setLoading(true);
            await ApiService.post('/hostel/facilities', facilityForm, token);
            setMessage({ type: 'success', text: 'Facility created successfully' });
            setShowFacilityForm(false);
            setFacilityForm({
                name: '',
                type: 'Common Area',
                description: '',
                location: '',
                capacity: '',
                images: [],
                rules: ''
            });
            fetchFacilities();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to create facility' });
        } finally {
            setLoading(false);
        }
    };

    const handleRoomCreate = async () => {
        try {
            setLoading(true);
            await ApiService.post('/hostel/rooms', roomForm, token);
            setMessage({ type: 'success', text: 'Room created successfully' });
            setShowRoomForm(false);
            setRoomForm({
                roomNumber: '',
                floor: '',
                block: '',
                roomType: 'Single',
                capacity: '',
                rentPerMonth: '',
                amenities: [],
                facilities: [],
                images: [],
                rules: '',
                notes: ''
            });
            fetchRooms();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to create room' });
        } finally {
            setLoading(false);
        }
    };

    const handleMessItemCreate = async () => {
        try {
            setLoading(true);
            await ApiService.post('/hostel/mess-menu-items', messItemForm, token);
            setMessage({ type: 'success', text: 'Mess menu item created successfully' });
            setShowMessItemForm(false);
            setMessItemForm({
                name: '',
                category: 'Breakfast',
                description: '',
                price: '',
                availableDays: [],
                availableTimeSlots: [],
                allergens: [],
                nutritionalInfo: {
                    calories: '',
                    protein: '',
                    carbs: '',
                    fat: ''
                },
                image: ''
            });
            fetchMessMenuItems();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to create mess menu item' });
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

    const getStatusColor = (status) => {
        switch (status) {
            case 'Available': return 'bg-green-100 text-green-800';
            case 'Occupied': return 'bg-blue-100 text-blue-800';
            case 'Under Maintenance': return 'bg-yellow-100 text-yellow-800';
            case 'Reserved': return 'bg-purple-100 text-purple-800';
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

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Enhanced Hostel Management</h1>
                    <p className="text-gray-500 text-sm mt-1">Complete hostel administration with mess menu, facilities, and room management</p>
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

            {/* Dashboard Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Total Rooms</p>
                            <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalRooms || 0}</p>
                        </div>
                        <div className="p-3 bg-blue-100 rounded-full">
                            <Home size={24} className="text-blue-600" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Total Facilities</p>
                            <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalFacilities || 0}</p>
                        </div>
                        <div className="p-3 bg-green-100 rounded-full">
                            <Building size={24} className="text-green-600" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Active Announcements</p>
                            <p className="text-2xl font-bold text-gray-900">{dashboardStats.activeAnnouncements || 0}</p>
                        </div>
                        <div className="p-3 bg-purple-100 rounded-full">
                            <Bell size={24} className="text-purple-600" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Total Complaints</p>
                            <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalComplaints || 0}</p>
                        </div>
                        <div className="p-3 bg-red-100 rounded-full">
                            <MessageSquare size={24} className="text-red-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                            activeTab === 'overview'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <TrendingUp size={18} className="inline mr-2" />
                        Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('facilities')}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                            activeTab === 'facilities'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <Building size={18} className="inline mr-2" />
                        Facilities
                    </button>
                    <button
                        onClick={() => setActiveTab('rooms')}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                            activeTab === 'rooms'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <Bed size={18} className="inline mr-2" />
                        Rooms
                    </button>
                    <button
                        onClick={() => setActiveTab('mess-menu')}
                        className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                            activeTab === 'mess-menu'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <Utensils size={18} className="inline mr-2" />
                        Mess Menu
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
                        Complaints
                    </button>
                </div>

                <div className="p-6">
                    {/* Overview Tab */}
                    {activeTab === 'overview' && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Hostel Overview</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h4 className="font-medium text-gray-700 mb-3">Quick Actions</h4>
                                    <div className="space-y-2">
                                        <button
                                            onClick={() => setShowFacilityForm(true)}
                                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                        >
                                            <Plus size={16} className="inline mr-2" />
                                            Add Facility
                                        </button>
                                        <button
                                            onClick={() => setShowRoomForm(true)}
                                            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                                        >
                                            <Plus size={16} className="inline mr-2" />
                                            Add Room
                                        </button>
                                        <button
                                            onClick={() => setShowMessItemForm(true)}
                                            className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                                        >
                                            <Plus size={16} className="inline mr-2" />
                                            Add Mess Item
                                        </button>
                                        <button
                                            onClick={() => setShowAnnouncementForm(true)}
                                            className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                                        >
                                            <Plus size={16} className="inline mr-2" />
                                            Add Announcement
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-700 mb-3">Recent Activity</h4>
                                    <div className="space-y-3">
                                        <div className="p-3 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-600">Latest complaints: {complaints.slice(0, 3).length}</p>
                                        </div>
                                        <div className="p-3 bg-blue-50 rounded-lg">
                                            <p className="text-sm text-gray-600">Available rooms: {rooms.filter(r => r.status === 'Available').length}</p>
                                        </div>
                                        <div className="p-3 bg-green-50 rounded-lg">
                                            <p className="text-sm text-gray-600">Active facilities: {facilities.filter(f => f.maintenanceStatus === 'Working').length}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Facilities Tab */}
                    {activeTab === 'facilities' && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-800">Facilities Management</h3>
                                <button
                                    onClick={() => setShowFacilityForm(true)}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                                >
                                    <Plus size={16} />
                                    Add Facility
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {facilities.map(facility => (
                                    <div key={facility._id} className="bg-white border border-gray-200 rounded-lg p-4">
                                        <div className="flex items-start justify-between mb-3">
                                            <h4 className="font-semibold text-gray-800">{facility.name}</h4>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(facility.maintenanceStatus)}`}>
                                                {facility.maintenanceStatus}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600 mb-2">{facility.description}</p>
                                        <div className="flex items-center gap-4 text-xs text-gray-500">
                                            <span>📍 {facility.location}</span>
                                            <span>👥 Capacity: {facility.capacity}</span>
                                            <span>🏢 Type: {facility.type}</span>
                                        </div>
                                        <div className="flex gap-2 mt-3">
                                            <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
                                                <Edit size={14} />
                                            </button>
                                            <button className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Rooms Tab */}
                    {activeTab === 'rooms' && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-800">Rooms Management</h3>
                                <button
                                    onClick={() => setShowRoomForm(true)}
                                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                                >
                                    <Plus size={16} />
                                    Add Room
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {rooms.map(room => (
                                    <div key={room._id} className="bg-white border border-gray-200 rounded-lg p-4">
                                        <div className="flex items-start justify-between mb-3">
                                            <h4 className="font-semibold text-gray-800">{room.roomNumber}</h4>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(room.status)}`}>
                                                {room.status}
                                            </span>
                                        </div>
                                        <div className="space-y-2 text-sm text-gray-600">
                                            <p>📍 {room.block} - {room.floor}</p>
                                            <p>🏠 Type: {room.roomType}</p>
                                            <p>👥 Capacity: {room.capacity}</p>
                                            <p>💰 Rent: ₹{room.rentPerMonth}/month</p>
                                        </div>
                                        <div className="flex gap-2 mt-3">
                                            <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
                                                <Edit size={14} />
                                            </button>
                                            <button className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Mess Menu Tab */}
                    {activeTab === 'mess-menu' && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-800">Mess Menu Management</h3>
                                <button
                                    onClick={() => setShowMessItemForm(true)}
                                    className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 flex items-center gap-2"
                                >
                                    <Plus size={16} />
                                    Add Menu Item
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {messMenuItems.map(item => (
                                    <div key={item._id} className="bg-white border border-gray-200 rounded-lg p-4">
                                        <div className="flex items-start justify-between mb-3">
                                            <h4 className="font-semibold text-gray-800">{item.name}</h4>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${item.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {item.available ? 'Available' : 'Unavailable'}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                                        <div className="flex items-center gap-4 text-xs text-gray-500">
                                            <span>🍽 Category: {item.category}</span>
                                            <span>💰 Price: ₹{item.price}</span>
                                        </div>
                                        <div className="flex gap-2 mt-3">
                                            <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
                                                <Edit size={14} />
                                            </button>
                                            <button className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Forms */}
                    {showFacilityForm && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                            <div className="bg-white rounded-lg p-6 w-full max-w-md">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold text-gray-800">Add Facility</h3>
                                    <button onClick={() => setShowFacilityForm(false)}>
                                        <X size={20} />
                                    </button>
                                </div>
                                <div className="space-y-4">
                                    <input
                                        type="text"
                                        placeholder="Facility Name"
                                        value={facilityForm.name}
                                        onChange={(e) => setFacilityForm({...facilityForm, name: e.target.value})}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                    />
                                    <select
                                        value={facilityForm.type}
                                        onChange={(e) => setFacilityForm({...facilityForm, type: e.target.value})}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                    >
                                        <option value="Common Area">Common Area</option>
                                        <option value="Study Room">Study Room</option>
                                        <option value="Kitchen">Kitchen</option>
                                        <option value="Bathroom">Bathroom</option>
                                        <option value="Recreation">Recreation</option>
                                        <option value="Sports">Sports</option>
                                        <option value="Medical">Medical</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    <textarea
                                        placeholder="Description"
                                        value={facilityForm.description}
                                        onChange={(e) => setFacilityForm({...facilityForm, description: e.target.value})}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                        rows={3}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Location"
                                        value={facilityForm.location}
                                        onChange={(e) => setFacilityForm({...facilityForm, location: e.target.value})}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                    />
                                    <input
                                        type="number"
                                        placeholder="Capacity"
                                        value={facilityForm.capacity}
                                        onChange={(e) => setFacilityForm({...facilityForm, capacity: e.target.value})}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleFacilityCreate}
                                            disabled={loading}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                        >
                                            {loading ? 'Creating...' : 'Create Facility'}
                                        </button>
                                        <button
                                            onClick={() => setShowFacilityForm(false)}
                                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    )}
                </div>
            </div>
        </div>
    );
};
};

export default EnhancedHostelManagement;
