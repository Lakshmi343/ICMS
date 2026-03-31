import React, { useState, useEffect } from 'react';
import { Megaphone, Calendar, User, Tag, AlertCircle, Filter } from 'lucide-react';
import ApiService from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const AnnouncementsPage = ({ userRole = 'Student' }) => {
    const { token, user } = useAuth();
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            setLoading(true);
            const response = await ApiService.get('/announcements', token);
            setAnnouncements(response.data || []);
        } catch (error) {
            console.error('Failed to fetch announcements:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredAnnouncements = announcements.filter(announcement => {
        const matchesFilter = filter === 'all' || announcement.type === filter;
        const matchesSearch = announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            announcement.content.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getTypeColor = (type) => {
        const colors = {
            'General': 'bg-blue-100 text-blue-800 border-blue-200',
            'Academic': 'bg-purple-100 text-purple-800 border-purple-200',
            'Placement': 'bg-green-100 text-green-800 border-green-200',
            'Hostel': 'bg-orange-100 text-orange-800 border-orange-200',
            'Event': 'bg-pink-100 text-pink-800 border-pink-200'
        };
        return colors[type] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const getTypeIcon = (type) => {
        const icons = {
            'General': Megaphone,
            'Academic': Calendar,
            'Placement': Tag,
            'Hostel': AlertCircle,
            'Event': Calendar
        };
        return icons[type] || Megaphone;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading announcements...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Announcements</h1>
                <p className="text-gray-600">Stay updated with the latest announcements and notifications</p>
            </div>

            {/* Filters and Search */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search announcements..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                            <Filter className="absolute left-3 top-2.5 text-gray-400" size={20} />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {['all', 'General', 'Academic', 'Placement', 'Hostel', 'Event'].map(type => (
                            <button
                                key={type}
                                onClick={() => setFilter(type)}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                    filter === type
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                {type === 'all' ? 'All' : type}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Announcements List */}
            <div className="space-y-4">
                {filteredAnnouncements.length > 0 ? (
                    filteredAnnouncements.map((announcement) => {
                        const TypeIcon = getTypeIcon(announcement.type);
                        return (
                            <div key={announcement._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg ${getTypeColor(announcement.type).split(' ')[0]}`}>
                                            <TypeIcon size={20} className={getTypeColor(announcement.type).split(' ')[1].replace('text-', '')} />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900">{announcement.title}</h3>
                                            <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                                <div className="flex items-center gap-1">
                                                    <Calendar size={14} />
                                                    <span>{new Date(announcement.createdAt).toLocaleDateString()}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <User size={14} />
                                                    <span>{announcement.postedBy?.name || 'Admin'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getTypeColor(announcement.type)}`}>
                                        {announcement.type}
                                    </span>
                                </div>
                                <div className="prose prose-sm max-w-none">
                                    <p className="text-gray-700 leading-relaxed">{announcement.content}</p>
                                </div>
                                {announcement.targetAudience && (
                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                        <p className="text-xs text-gray-500">
                                            Target Audience: {announcement.targetAudience.all ? 'All Users' : 'Specific Groups'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        );
                    })
                ) : (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                        <Megaphone size={48} className="mx-auto text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No announcements found</h3>
                        <p className="text-gray-500">
                            {searchTerm || filter !== 'all' 
                                ? 'Try adjusting your search or filter criteria' 
                                : 'No announcements have been posted yet'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AnnouncementsPage;
