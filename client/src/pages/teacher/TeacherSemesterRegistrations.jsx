import React, { useState, useEffect } from 'react';
import { Users, FileText, CheckCircle, XCircle, Clock, Send, Eye, AlertCircle } from 'lucide-react';
import ApiService from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const TeacherSemesterRegistrations = () => {
    const { user } = useAuth();
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRegistration, setSelectedRegistration] = useState(null);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewForm, setReviewForm] = useState({
        status: 'Teacher_Reviewed',
        comments: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [filter, setFilter] = useState('Pending');

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchRegistrations();
    }, [filter]);

    const fetchRegistrations = async () => {
        try {
            setLoading(true);
            const response = await ApiService.get(`/semester/teacher/requests?status=${filter}`, token);
            console.log('Teacher registrations response:', response);
            setRegistrations(response?.registrations || []);
        } catch (error) {
            console.error('Error fetching registrations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleReview = (registration) => {
        setSelectedRegistration(registration);
        setReviewForm({
            status: 'Teacher_Reviewed',
            comments: ''
        });
        setShowReviewModal(true);
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const response = await ApiService.put(
                `/semester/teacher/review/${selectedRegistration._id}`,
                reviewForm,
                token
            );

            if (response.success) {
                setShowReviewModal(false);
                setSelectedRegistration(null);
                fetchRegistrations();
                alert('Review submitted successfully!');
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            alert(error.response?.data?.message || 'Failed to submit review');
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return 'text-yellow-600 bg-yellow-100';
            case 'Teacher_Reviewed': return 'text-blue-600 bg-blue-100';
            case 'HOD_Approved': return 'text-green-600 bg-green-100';
            case 'HOD_Rejected': return 'text-red-600 bg-red-100';
            case 'Completed': return 'text-emerald-600 bg-emerald-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'Pending': return 'Pending Review';
            case 'Teacher_Reviewed': return 'Teacher Reviewed';
            case 'HOD_Approved': return 'HOD Approved';
            case 'HOD_Rejected': return 'HOD Rejected';
            case 'Completed': return 'Completed';
            default: return status;
        }
    };

    const filteredRegistrations = registrations.filter(reg => 
        filter === 'All' || reg.status === filter
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Semester Registrations</h1>
                    <p className="text-gray-600">Review and forward student registration requests</p>
                </div>
                
                {/* Filter */}
                <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700">Filter:</label>
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                        <option value="Pending">Pending</option>
                        <option value="Teacher_Reviewed">Teacher Reviewed</option>
                        <option value="All">All</option>
                    </select>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-yellow-100 rounded-lg">
                            <Clock size={20} className="text-yellow-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Pending</p>
                            <p className="text-xl font-bold text-gray-800">
                                {registrations.filter(r => r.status === 'Pending').length}
                            </p>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <Eye size={20} className="text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Reviewed</p>
                            <p className="text-xl font-bold text-gray-800">
                                {registrations.filter(r => r.status === 'Teacher_Reviewed').length}
                            </p>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <CheckCircle size={20} className="text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Approved</p>
                            <p className="text-xl font-bold text-gray-800">
                                {registrations.filter(r => r.status === 'HOD_Approved').length}
                            </p>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-red-100 rounded-lg">
                            <XCircle size={20} className="text-red-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Rejected</p>
                            <p className="text-xl font-bold text-gray-800">
                                {registrations.filter(r => r.status === 'HOD_Rejected').length}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Registrations List */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-800">
                        Registration Requests ({filteredRegistrations.length})
                    </h3>
                </div>
                
                {loading ? (
                    <div className="p-6 space-y-4">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-20 bg-gray-50 rounded-lg animate-pulse"></div>
                        ))}
                    </div>
                ) : filteredRegistrations.length === 0 ? (
                    <div className="p-6 text-center text-gray-500">
                        <Users size={48} className="mx-auto mb-3 opacity-30" />
                        <p>No registration requests found</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {filteredRegistrations.map((registration, index) => (
                            <div key={index} className="p-6 hover:bg-gray-50">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h4 className="font-semibold text-gray-800">
                                                {registration.student?.name}
                                            </h4>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(registration.status)}`}>
                                                {getStatusText(registration.status)}
                                            </span>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                                            <div>
                                                <span className="font-medium">Email:</span> {registration.student?.email}
                                            </div>
                                            <div>
                                                <span className="font-medium">Roll Number:</span> {registration.student?.rollNumber}
                                            </div>
                                            <div>
                                                <span className="font-medium">Current:</span> {registration.currentSemester} - {registration.currentYear}
                                            </div>
                                            <div>
                                                <span className="font-medium">Requested:</span> {registration.requestedSemester} - {registration.requestedYear}
                                            </div>
                                            <div>
                                                <span className="font-medium">Department:</span> {registration.department?.name}
                                            </div>
                                            <div>
                                                <span className="font-medium">Course:</span> {registration.course?.name}
                                            </div>
                                        </div>

                                        {registration.documents && registration.documents.length > 0 && (
                                            <div className="mt-3">
                                                <h5 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                                                    <FileText size={16} />
                                                    Documents ({registration.documents.length})
                                                </h5>
                                                <div className="flex flex-wrap gap-2">
                                                    {registration.documents.map((doc, docIndex) => (
                                                        <div key={docIndex} className="bg-gray-100 px-2 py-1 rounded text-xs">
                                                            {doc.name}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {registration.teacherComments && (
                                            <div className="mt-3 p-3 bg-blue-50 rounded border">
                                                <p className="text-sm">
                                                    <span className="font-medium text-blue-800">Teacher's Review:</span>
                                                    <span className="text-blue-700"> {registration.teacherComments}</span>
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* Actions */}
                                    <div className="flex flex-col gap-2 ml-4">
                                        {registration.status === 'Pending' && (
                                            <button
                                                onClick={() => handleReview(registration)}
                                                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm flex items-center gap-2"
                                            >
                                                <Eye size={14} />
                                                Review
                                            </button>
                                        )}
                                        
                                        {registration.status === 'Teacher_Reviewed' && (
                                            <div className="text-xs text-gray-500 text-center">
                                                Forwarded to HOD
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Review Modal */}
            {showReviewModal && selectedRegistration && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg w-full max-w-2xl">
                        <div className="p-6 border-b border-gray-200">
                            <h3 className="text-xl font-bold text-gray-800">
                                Review Registration Request
                            </h3>
                        </div>
                        
                        <div className="p-6">
                            {/* Student Info */}
                            <div className="bg-gray-50 p-4 rounded-lg mb-4">
                                <h4 className="font-semibold text-gray-800 mb-3">Student Information</h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium">Name:</span> {selectedRegistration.student?.name}
                                    </div>
                                    <div>
                                        <span className="font-medium">Email:</span> {selectedRegistration.student?.email}
                                    </div>
                                    <div>
                                        <span className="font-medium">Roll Number:</span> {selectedRegistration.student?.rollNumber}
                                    </div>
                                    <div>
                                        <span className="font-medium">Department:</span> {selectedRegistration.department?.name}
                                    </div>
                                </div>
                            </div>

                            {/* Registration Details */}
                            <div className="bg-blue-50 p-4 rounded-lg mb-4">
                                <h4 className="font-semibold text-gray-800 mb-3">Registration Details</h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium">Current Semester:</span> {selectedRegistration.currentSemester}
                                    </div>
                                    <div>
                                        <span className="font-medium">Current Year:</span> {selectedRegistration.currentYear}
                                    </div>
                                    <div>
                                        <span className="font-medium">Requested Semester:</span> {selectedRegistration.requestedSemester}
                                    </div>
                                    <div>
                                        <span className="font-medium">Requested Year:</span> {selectedRegistration.requestedYear}
                                    </div>
                                </div>
                            </div>

                            {/* Review Form */}
                            <form onSubmit={handleSubmitReview}>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Review Action *
                                    </label>
                                    <select
                                        value={reviewForm.status}
                                        onChange={(e) => setReviewForm(prev => ({ ...prev, status: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        required
                                    >
                                        <option value="Teacher_Reviewed">Forward to HOD</option>
                                        <option value="Rejected">Reject</option>
                                    </select>
                                </div>

                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Comments *
                                    </label>
                                    <textarea
                                        value={reviewForm.comments}
                                        onChange={(e) => setReviewForm(prev => ({ ...prev, comments: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        rows={4}
                                        placeholder="Enter your review comments..."
                                        required
                                    />
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {submitting ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                <Send size={16} />
                                                Submit Review
                                            </>
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowReviewModal(false)}
                                        className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherSemesterRegistrations;
