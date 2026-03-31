import React, { useState, useEffect } from 'react';
import { BookOpen, Upload, FileText, AlertCircle, CheckCircle, Clock, Send } from 'lucide-react';
import ApiService from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const SemesterRegistration = () => {
    const { user } = useAuth();
    const [canRegister, setCanRegister] = useState(false);
    const [eligibility, setEligibility] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        requestedSemester: '',
        requestedYear: '',
        department: '',
        course: '',
        documents: []
    });
    const [myRequests, setMyRequests] = useState([]);

    const token = localStorage.getItem('token');

    useEffect(() => {
        checkEligibility();
        fetchMyRequests();
    }, []);

    const checkEligibility = async () => {
        try {
            console.log('Checking semester registration eligibility...');
            const response = await ApiService.get('/semester/check-eligibility', token);
            console.log('Eligibility response:', response);
            setEligibility(response);
            setCanRegister(response?.canRegister || false);
            console.log('Can register set to:', response?.canRegister);
        } catch (error) {
            console.error('Error checking eligibility:', error);
        }
    };

    const fetchMyRequests = async () => {
        try {
            const response = await ApiService.get('/semester/my-requests', token);
            console.log('My requests response:', response);
            setMyRequests(response?.registrations || []);
        } catch (error) {
            console.error('Error fetching requests:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await ApiService.post('/semester/register', formData, token);
            
            if (response.success) {
                setShowModal(false);
                setFormData({
                    requestedSemester: '',
                    requestedYear: '',
                    department: '',
                    course: '',
                    documents: []
                });
                fetchMyRequests();
                checkEligibility();
                
                alert('Semester registration request submitted successfully!');
            }
        } catch (error) {
            console.error('Error submitting registration:', error);
            alert(error.response?.data?.message || 'Failed to submit registration');
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = (e) => {
        const files = Array.from(e.target.files);
        const newDocuments = files.map(file => ({
            name: file.name,
            file: file,
            type: 'Other'
        }));
        
        setFormData(prev => ({
            ...prev,
            documents: [...prev.documents, ...newDocuments]
        }));
    };

    const removeDocument = (index) => {
        setFormData(prev => ({
            ...prev,
            documents: prev.documents.filter((_, i) => i !== index)
        }));
    };

    const getNextSemester = () => {
        const currentSem = parseInt(user?.semester?.replace('Semester ', '') || 1);
        const currentYear = user?.year || 1;
        
        if (currentSem === 6) {
            return { semester: 1, year: currentYear + 1 };
        } else {
            return { semester: currentSem + 1, year: currentYear };
        }
    };

    const nextSemester = getNextSemester();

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

    return (
        <div className="space-y-6">
            {/* Eligibility Check */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <BookOpen size={24} className="text-blue-600" />
                    Semester Registration
                </h2>
                
                {eligibility && (
                    <div className="space-y-4">
                        {eligibility.pendingFees.length > 0 && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <AlertCircle size={20} className="text-red-600 mt-1" />
                                    <div>
                                        <h3 className="font-semibold text-red-800">Pending Fees</h3>
                                        <p className="text-red-700 text-sm mt-1">
                                            You have pending fees. Please clear all fees before registering for next semester.
                                        </p>
                                        <div className="mt-2 space-y-1">
                                            {eligibility.pendingFees.map((fee, index) => (
                                                <div key={index} className="flex justify-between items-center bg-white p-2 rounded border">
                                                    <span className="font-medium">{fee.name}</span>
                                                    <span className="text-red-600 font-bold">₹{fee.balanceAmount.toLocaleString()}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {eligibility.hasPendingRequest && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <Clock size={20} className="text-yellow-600 mt-1" />
                                    <div>
                                        <h3 className="font-semibold text-yellow-800">Pending Request</h3>
                                        <p className="text-yellow-700 text-sm mt-1">
                                            You already have a pending semester registration request.
                                        </p>
                                        <div className="mt-2 bg-white p-3 rounded border">
                                            <p className="font-medium">
                                                Requested: {eligibility.pendingRequest?.requestedSemester} - {eligibility.pendingRequest?.requestedYear}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Status: <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(eligibility.pendingRequest.status)}`}>
                                                    {getStatusText(eligibility.pendingRequest.status)}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {canRegister && (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <CheckCircle size={20} className="text-green-600 mt-1" />
                                    <div>
                                        <h3 className="font-semibold text-green-800">Eligible for Registration</h3>
                                        <p className="text-green-700 text-sm mt-1">
                                            You can register for the next semester. No pending fees found.
                                        </p>
                                        <button
                                            onClick={() => {
                                                console.log('Register button clicked');
                                                setShowModal(true);
                                            }}
                                            className="mt-3 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
                                        >
                                            <BookOpen size={16} />
                                            Register for {nextSemester.semester} - {nextSemester.year}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                      
                    </div>
                )}
            </div>

            {/* My Requests */}
            {myRequests.length > 0 && (
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">My Registration Requests</h3>
                    <div className="space-y-3">
                        {myRequests.map((request, index) => (
                            <div key={index} className="border border-gray-200 rounded-lg p-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-semibold text-gray-800">
                                            {request.requestedSemester} - {request.requestedYear}
                                        </h4>
                                        <p className="text-sm text-gray-600">
                                            From: {request.currentSemester} - {request.currentYear}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Department: {request.department?.name}
                                        </p>
                                        {request.teacherComments && (
                                            <p className="text-sm text-blue-600 mt-2">
                                                Teacher: {request.teacherComments}
                                            </p>
                                        )}
                                        {request.hodComments && (
                                            <p className="text-sm text-green-600 mt-1">
                                                HOD: {request.hodComments}
                                            </p>
                                        )}
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                                        {getStatusText(request.status)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Registration Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <h3 className="text-xl font-bold text-gray-800">
                                Register for {nextSemester.semester} - {nextSemester.year}
                            </h3>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Current Semester
                                    </label>
                                    <input
                                        type="text"
                                        value={user?.semester || ''}
                                        disabled
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Current Year
                                    </label>
                                    <input
                                        type="text"
                                        value={user?.year || ''}
                                        disabled
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Requested Semester *
                                    </label>
                                    <select
                                        value={formData.requestedSemester}
                                        onChange={(e) => setFormData(prev => ({ ...prev, requestedSemester: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        required
                                    >
                                        <option value="">Select Semester</option>
                                        {[1, 2, 3, 4, 5, 6].map(sem => (
                                            <option key={sem} value={`Semester ${sem}`}>
                                                Semester {sem}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Requested Year *
                                    </label>
                                    <select
                                        value={formData.requestedYear}
                                        onChange={(e) => setFormData(prev => ({ ...prev, requestedYear: parseInt(e.target.value) }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        required
                                    >
                                        <option value="">Select Year</option>
                                        {[1, 2, 3, 4].map(year => (
                                            <option key={year} value={year}>
                                                Year {year}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Document Upload */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Supporting Documents
                                </label>
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                                    <input
                                        type="file"
                                        multiple
                                        onChange={handleFileUpload}
                                        className="hidden"
                                        id="document-upload"
                                    />
                                    <label
                                        htmlFor="document-upload"
                                        className="flex flex-col items-center cursor-pointer"
                                    >
                                        <Upload size={32} className="text-gray-400 mb-2" />
                                        <span className="text-sm text-gray-600">
                                            Click to upload documents (Marksheets, Fee Receipts, etc.)
                                        </span>
                                    </label>
                                </div>
                                
                                {formData.documents.length > 0 && (
                                    <div className="mt-3 space-y-2">
                                        {formData.documents.map((doc, index) => (
                                            <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                                <div className="flex items-center gap-2">
                                                    <FileText size={16} className="text-gray-600" />
                                                    <span className="text-sm">{doc.name}</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeDocument(index)}
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <Send size={16} />
                                            Submit Request
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SemesterRegistration;
