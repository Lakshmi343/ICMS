import React, { useState } from 'react';
import {
    Search, Plus, Filter, MoreVertical,
    Trash2, Edit, CheckCircle2, XCircle, ChevronLeft, ChevronRight, AlertCircle, ExternalLink
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUsers, useAcademic } from '../../hooks/useApi';

const UserManagement = () => {
    const [showAddModal, setShowAddModal] = useState(false);
    const [filterRole, setFilterRole] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');
    const [filterCourse, setFilterCourse] = useState('');
    const [filterYear, setFilterYear] = useState('');
    const [filterSemester, setFilterSemester] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: 'Student',
        department: '',
        degree: '',
        course: '',
        year: '',
        semester: '',
        status: 'Active'
    });
    const [editingUser, setEditingUser] = useState(null);
    const [verifyingUser, setVerifyingUser] = useState(null);
    const [verificationForm, setVerificationForm] = useState({ status: 'Verified', comments: '' });
    const [submitError, setSubmitError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { token } = useAuth();
    const { users, pagination, loading, error, fetchUsers, createUser, updateUser, deleteUser, verifyStudentProfile } = useUsers(token, {
        role: filterRole !== 'All' ? filterRole : undefined,
        department: filterDepartment || undefined,
        course: filterCourse || undefined,
        year: filterYear || undefined,
        semester: filterSemester || undefined,
        search: searchTerm,
        page: currentPage,
        limit: 10
    });

    const {
        departments, degrees, courses,
        fetchDepartments, fetchDegrees, fetchCourses
    } = useAcademic(token);

    // Fetch academic data on mount
    React.useEffect(() => {
        if (token) {
            fetchDepartments();
            fetchDegrees();
            fetchCourses();
        }
    }, [token]);

    // Derived state for dropdowns
    const availableCourses = courses.filter(c =>
        (formData.department && c.department?.code === departments.find(d => d._id === formData.department)?.code) ||
        (formData.department && c.department?._id === formData.department) ||

        c.department?._id === formData.department &&
        (formData.degree ? c.degreeType?._id === formData.degree : true)
    );

    const selectedCourse = courses.find(c => c._id === formData.course);
    const availableYears = selectedCourse ? Array.from({ length: selectedCourse.durationYears }, (_, i) => i + 1) : [];
    const availableSemesters = selectedCourse && formData.year
        ? (selectedCourse.yearStructure?.find(y => y.year === parseInt(formData.year))?.semesters || [])
        : [];


    // Derived state for Filter dropdowns
    const filterAvailableCourses = courses.filter(c =>
        !filterDepartment || (c.department?._id === filterDepartment || c.department === filterDepartment)
    );
    const filterSelectedCourse = courses.find(c => c._id === filterCourse);
    const filterAvailableYears = filterSelectedCourse ? Array.from({ length: filterSelectedCourse.durationYears }, (_, i) => i + 1) : [];
    const filterAvailableSemesters = filterSelectedCourse && filterYear
        ? (filterSelectedCourse.yearStructure?.find(y => y.year === parseInt(filterYear))?.semesters || [])
        : [];

    const getVerificationBadge = (status) => {
        switch (status) {
            case 'Verified': return 'bg-green-100 text-green-700';
            case 'Rejected': return 'bg-red-100 text-red-700';
            case 'Pending': return 'bg-yellow-100 text-yellow-700';
            default: return 'bg-slate-100 text-slate-500';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
                    <p className="text-slate-500">Manage students, faculty, and other staff members.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="btn-primary flex items-center space-x-2 px-6"
                >
                    <Plus size={20} />
                    <span>Add New User</span>
                </button>
            </div>

            {/* Filters & Search */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name, email, ID or department..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-field pl-10 bg-slate-50 border-transparent focus:bg-white"
                    />
                </div>
                <div className="flex gap-2 flex-wrap items-end">
                    {(filterRole === 'Student' || filterRole === 'Teacher' || filterRole === 'HOD') && (
                        <select
                            className="input-field w-auto min-w-[150px] bg-slate-50 border-transparent focus:bg-white"
                            value={filterDepartment}
                            onChange={(e) => {
                                setFilterDepartment(e.target.value);
                                setFilterCourse(''); setFilterYear(''); setFilterSemester('');
                                setCurrentPage(1);
                            }}
                        >
                            <option value="">All Departments</option>
                            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                        </select>
                    )}

                    {filterRole === 'Student' && (
                        <>
                            <select
                                className="input-field w-auto min-w-[150px] bg-slate-50 border-transparent focus:bg-white"
                                value={filterCourse}
                                onChange={(e) => {
                                    setFilterCourse(e.target.value);
                                    setFilterYear(''); setFilterSemester('');
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="">All Courses</option>
                                {filterAvailableCourses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                            </select>
                            <select
                                className="input-field w-auto min-w-[100px] bg-slate-50 border-transparent focus:bg-white"
                                value={filterYear}
                                onChange={(e) => {
                                    setFilterYear(e.target.value);
                                    setFilterSemester('');
                                    setCurrentPage(1);
                                }}
                                disabled={!filterCourse}
                            >
                                <option value="">All Years</option>
                                {filterAvailableYears.map(y => <option key={y} value={y}>Year {y}</option>)}
                            </select>
                        </>
                    )}

                    <select
                        className="input-field w-auto min-w-[150px] bg-slate-50 border-transparent focus:bg-white"
                        value={filterRole}
                        onChange={(e) => {
                            setFilterRole(e.target.value);
                            setFilterDepartment(''); setFilterCourse(''); setFilterYear(''); setFilterSemester('');
                            setCurrentPage(1);
                        }}
                    >
                        <option value="All">All Roles</option>
                        <option value="Student">Student</option>
                        <option value="Teacher">Teacher</option>
                        <option value="HOD">HOD</option>
                        <option value="Principal">Principal</option>
                        <option value="PlacementOfficer">Placement Officer</option>
                    </select>
                    <button
                        onClick={() => fetchUsers()}
                        className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors"
                        disabled={loading}
                    >
                        <Filter size={20} />
                    </button>
                </div>
            </div>

            {/* Table Container */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User Information</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ID / Role</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Department</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Password</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status / Profile</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                                        Loading users...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center">
                                        <div className="flex items-center justify-center space-x-2 text-red-600">
                                            <AlertCircle size={20} />
                                            <span>{error}</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                                        No users found
                                    </td>
                                </tr>
                            ) : (
                                users.map((user) => (
                                    <tr key={user._id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm">
                                                    {user.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-slate-800">{user.name}</div>
                                                    <div className="text-[10px] text-slate-400 font-medium italic">{user.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <p className="text-xs font-bold text-slate-900">{user.studentId || user.role}</p>
                                                {user.studentId && <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter bg-slate-100 px-1.5 py-0.5 rounded w-fit">{user.role}</p>}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-slate-600">
                                            {user.department?.name || (user.department?.code) || (typeof user.department === 'string' ? user.department : '-')}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-bold text-primary-600 font-mono">
                                            {user.plainPassword || '******'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1.5">
                                                <div className="flex items-center space-x-1.5">
                                                    {user.status === 'Active' ? (
                                                        <CheckCircle2 size={12} className="text-green-500" />
                                                    ) : (
                                                        <XCircle size={12} className="text-slate-300" />
                                                    )}
                                                    <span className={`text-[10px] font-bold ${user.status === 'Active' ? 'text-green-600' : 'text-slate-400'}`}>
                                                        {user.status}
                                                    </span>
                                                </div>
                                                {user.role === 'Student' && (
                                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded italic border ${getVerificationBadge(user.profileVerificationStatus)}`}>
                                                        {user.profileVerificationStatus || 'UNINITIALIZED'}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-2">
                                                {user.role === 'Student' && (
                                                    <button
                                                        onClick={() => {
                                                            setVerifyingUser(user);
                                                            setVerificationForm({ status: 'Verified', comments: '' });
                                                        }}
                                                        className="p-1.5 hover:bg-indigo-50 rounded-lg text-indigo-400 hover:text-indigo-600 transition-all title='Verify Profile'"
                                                    >
                                                        <CheckCircle2 size={16} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => {
                                                        setEditingUser(user);
                                                        setFormData({
                                                            name: user.name,
                                                            email: user.email,
                                                            role: user.role,
                                                            department: user.department?._id || user.department || '',
                                                            degree: user.degree?._id || user.degree || '',
                                                            course: user.course?._id || user.course || '',
                                                            year: user.year || '',
                                                            semester: user.semester || '',
                                                            status: user.status
                                                        });
                                                        setShowAddModal(true);
                                                    }}
                                                    className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-primary-600 transition-all"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        if (window.confirm('Are you sure you want to delete this user?')) {
                                                            deleteUser(user._id);
                                                        }
                                                    }}
                                                    className="p-1.5 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-all"
                                                    disabled={loading}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                    <div className="text-sm text-slate-500">
                        {pagination && (
                            <>Showing <span className="font-bold text-slate-800">
                                {(pagination.page - 1) * pagination.limit + 1}
                            </span> to <span className="font-bold text-slate-800">
                                    {Math.min(pagination.page * pagination.limit, pagination.total)}
                                </span> of <span className="font-bold text-slate-800">{pagination.total}</span> users</>
                        )}
                    </div>
                    <div className="flex items-center space-x-2">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:bg-white disabled:opacity-50"
                            disabled={!pagination || pagination.page === 1}
                        >
                            <ChevronLeft size={18} />
                        </button>
                        <button
                            onClick={() => setCurrentPage(prev => pagination && prev < pagination.pages ? prev + 1 : prev)}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-white"
                            disabled={!pagination || pagination.page === pagination.pages}
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Verification Modal */}
            {
                verifyingUser && (
                    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setVerifyingUser(null)}></div>
                        <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl animate-scale-up overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">Verify Profile</h3>
                                    <p className="text-xs text-slate-500">Reviewing: {verifyingUser.name} ({verifyingUser.studentId})</p>
                                </div>
                                <button onClick={() => setVerifyingUser(null)} className="text-slate-400 hover:text-slate-600"><XCircle size={24} /></button>
                            </div>
                            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                                {/* Personal & Academic Details Section */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <h4 className="text-[10px] font-bold text-primary-600 uppercase tracking-widest border-b border-primary-100 pb-1">Personal Details</h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-[10px] text-slate-400 uppercase font-bold">Gender</p>
                                                <p className="text-sm font-semibold text-slate-700">{verifyingUser.gender || '-'}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-400 uppercase font-bold">DOB</p>
                                                <p className="text-sm font-semibold text-slate-700">{verifyingUser.dob ? new Date(verifyingUser.dob).toLocaleDateString() : '-'}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-400 uppercase font-bold">Blood Group</p>
                                                <p className="text-sm font-semibold text-slate-700">{verifyingUser.bloodGroup || '-'}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-400 uppercase font-bold">Phone</p>
                                                <p className="text-sm font-semibold text-slate-700">{verifyingUser.phone || '-'}</p>
                                            </div>
                                        </div>
                                        <div className="pt-2">
                                            <p className="text-[10px] text-slate-400 uppercase font-bold">Current Address</p>
                                            <p className="text-xs font-semibold text-slate-700 leading-relaxed">{verifyingUser.address || '-'}</p>
                                        </div>
                                        <h4 className="text-[10px] font-bold text-primary-600 uppercase tracking-widest border-b border-primary-100 pb-1 pt-2">Family Information</h4>
                                        <div className="space-y-2">
                                            <div>
                                                <p className="text-[10px] text-slate-400 uppercase font-bold">Father's Name</p>
                                                <p className="text-sm font-semibold text-slate-700">{verifyingUser.fatherName || '-'}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-400 uppercase font-bold">Mother's Name</p>
                                                <p className="text-sm font-semibold text-slate-700">{verifyingUser.motherName || '-'}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h4 className="text-[10px] font-bold text-primary-600 uppercase tracking-widest border-b border-primary-100 pb-1">Academic History</h4>
                                        <div className="space-y-3">
                                            <div>
                                                <p className="text-[10px] text-slate-400 uppercase font-bold">Previous School</p>
                                                <p className="text-sm font-semibold text-slate-700">{verifyingUser.previousSchool || '-'}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-400 uppercase font-bold">Previous Board</p>
                                                <p className="text-sm font-semibold text-slate-700">{verifyingUser.previousBoard || '-'}</p>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <p className="text-[10px] text-slate-400 uppercase font-bold">10th %</p>
                                                    <p className="text-sm font-semibold text-slate-700">{verifyingUser.tenthPercentage ? `${verifyingUser.tenthPercentage}%` : '-'}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-slate-400 uppercase font-bold">12th %</p>
                                                    <p className="text-sm font-semibold text-slate-700">{verifyingUser.twelfthPercentage ? `${verifyingUser.twelfthPercentage}%` : '-'}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Document Preview Links */}
                                        <div className="bg-slate-50 rounded-xl p-3 space-y-2">
                                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Documents</h4>
                                            <div className="grid grid-cols-1 gap-2">
                                                {verifyingUser.documents?.tenthCertificate && (
                                                    <a href={`http://localhost:5000/${verifyingUser.documents.tenthCertificate}`} target="_blank" className="flex items-center justify-between p-2 bg-white rounded border border-slate-100 hover:border-primary-300 transition-colors">
                                                        <span className="text-xs font-medium text-slate-700">10th Cert</span>
                                                        <ExternalLink size={12} className="text-primary-500" />
                                                    </a>
                                                )}
                                                {verifyingUser.documents?.twelfthCertificate && (
                                                    <a href={`http://localhost:5000/${verifyingUser.documents.twelfthCertificate}`} target="_blank" className="flex items-center justify-between p-2 bg-white rounded border border-slate-100 hover:border-primary-300 transition-colors">
                                                        <span className="text-xs font-medium text-slate-700">12th Cert</span>
                                                        <ExternalLink size={12} className="text-primary-500" />
                                                    </a>
                                                )}
                                                {verifyingUser.documents?.idProof && (
                                                    <a href={`http://localhost:5000/${verifyingUser.documents.idProof}`} target="_blank" className="flex items-center justify-between p-2 bg-white rounded border border-slate-100 hover:border-primary-300 transition-colors">
                                                        <span className="text-xs font-medium text-slate-700">ID Proof</span>
                                                        <ExternalLink size={12} className="text-primary-500" />
                                                    </a>
                                                )}
                                                {verifyingUser.documents?.otherCertificates?.map((cert, index) => (
                                                    <a key={index} href={`http://localhost:5000/${cert}`} target="_blank" className="flex items-center justify-between p-2 bg-white rounded border border-slate-100 hover:border-primary-300 transition-colors">
                                                        <span className="text-xs font-medium text-slate-700">Extra Cert {index + 1}</span>
                                                        <ExternalLink size={12} className="text-primary-500" />
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Decision</label>
                                        <div className="flex gap-4">
                                            <label className="flex-1 cursor-pointer group">
                                                <input
                                                    type="radio"
                                                    name="verifyStatus"
                                                    className="hidden"
                                                    checked={verificationForm.status === 'Verified'}
                                                    onChange={() => setVerificationForm({ ...verificationForm, status: 'Verified' })}
                                                />
                                                <div className={`p-3 rounded-xl border-2 text-center transition-all ${verificationForm.status === 'Verified' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-100 bg-slate-50 text-slate-400 group-hover:bg-slate-100'}`}>
                                                    <p className="text-sm font-bold">Approve</p>
                                                </div>
                                            </label>
                                            <label className="flex-1 cursor-pointer group">
                                                <input
                                                    type="radio"
                                                    name="verifyStatus"
                                                    className="hidden"
                                                    checked={verificationForm.status === 'Rejected'}
                                                    onChange={() => setVerificationForm({ ...verificationForm, status: 'Rejected' })}
                                                />
                                                <div className={`p-3 rounded-xl border-2 text-center transition-all ${verificationForm.status === 'Rejected' ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-100 bg-slate-50 text-slate-400 group-hover:bg-slate-100'}`}>
                                                    <p className="text-sm font-bold">Reject</p>
                                                </div>
                                            </label>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Comments / Reason</label>
                                        <textarea
                                            className="input-field"
                                            rows="3"
                                            placeholder="Add any verification notes or rejection reasons..."
                                            value={verificationForm.comments}
                                            onChange={(e) => setVerificationForm({ ...verificationForm, comments: e.target.value })}
                                        ></textarea>
                                    </div>
                                </div>

                                {submitError && (
                                    <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-600 animate-fade-in">
                                        <AlertCircle size={16} />
                                        <p className="text-xs font-bold">{submitError}</p>
                                    </div>
                                )}

                                <div className="flex gap-3 pt-4">
                                    <button
                                        onClick={() => setVerifyingUser(null)}
                                        className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={async () => {
                                            setIsSubmitting(true);
                                            setSubmitError('');
                                            try {
                                                await verifyStudentProfile(verifyingUser._id, verificationForm.status, verificationForm.comments);
                                                setVerifyingUser(null);
                                            } catch (err) {
                                                setSubmitError(err.message);
                                            } finally {
                                                setIsSubmitting(false);
                                            }
                                        }}
                                        disabled={isSubmitting}
                                        className="flex-[2] py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                Submitting...
                                            </>
                                        ) : 'Submit Decision'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }


            {/* Add User Modal */}
            {
                showAddModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
                        <div className="relative bg-white w-full max-w-xl rounded-2xl shadow-2xl animate-scale-up overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-slate-900">
                                    {editingUser ? 'Edit User' : 'Add New User'}
                                </h3>
                                <button
                                    onClick={() => {
                                        setShowAddModal(false);
                                        setEditingUser(null);
                                        setFormData({
                                            name: '',
                                            email: '',
                                            role: 'Student',
                                            department: '',
                                            status: 'Active'
                                        });
                                        setSubmitError('');
                                    }}
                                    className="text-slate-400 hover:text-slate-600"
                                >
                                    <XCircle size={24} />
                                </button>
                            </div>

                            <form className="p-6 space-y-4" onSubmit={async (e) => {
                                e.preventDefault();
                                setSubmitError('');

                                try {
                                    if (editingUser) {
                                        await updateUser(editingUser._id, formData);
                                    } else {
                                        await createUser(formData);
                                    }

                                    setShowAddModal(false);
                                    setEditingUser(null);
                                    setFormData({
                                        name: '',
                                        email: '',
                                        role: 'Student',
                                        department: '',
                                        degree: '',
                                        course: '',
                                        year: '',
                                        semester: '',
                                        status: 'Active'
                                    });
                                } catch (error) {
                                    setSubmitError(error.message);
                                }
                            }}>
                                {submitError && (
                                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-center space-x-2">
                                        <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
                                        <span className="text-sm text-red-700">{submitError}</span>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="John Doe"
                                            className="input-field"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            placeholder="john@college.edu"
                                            className="input-field"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Role</label>
                                        <select
                                            className="input-field"
                                            value={formData.role}
                                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        >
                                            <option value="Student">Student</option>
                                            <option value="Teacher">Teacher</option>
                                            <option value="HOD">HOD</option>
                                            <option value="Principal">Principal</option>
                                            <option value="PlacementOfficer">Placement Officer</option>
                                            <option value="Accounts">Accounts</option>
                                        </select>
                                    </div>

                                    {/* Dynamic Academic Fields */}
                                    {['Teacher', 'HOD'].includes(formData.role) ? (
                                        <>
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Department</label>
                                                <select
                                                    className="input-field"
                                                    value={formData.department}
                                                    onChange={(e) => setFormData({ ...formData, department: e.target.value, course: '' })}
                                                    required
                                                >
                                                    <option value="">Select Department</option>
                                                    {departments.map(dept => (
                                                        <option key={dept._id} value={dept._id}>{dept.name}</option> // Store ID
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assigned Course</label>
                                                <select
                                                    className="input-field"
                                                    value={formData.course}
                                                    onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                                                    required
                                                    disabled={!formData.department}
                                                >
                                                    <option value="">Select Course</option>
                                                    {availableCourses.map(course => (
                                                        <option key={course._id} value={course._id}>{course.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </>
                                    ) : formData.role === 'Student' ? (
                                        <>
                                            {/* 1. Department */}
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Department</label>
                                                <select
                                                    className="input-field"
                                                    value={formData.department}
                                                    onChange={(e) => {
                                                        setFormData({
                                                            ...formData,
                                                            department: e.target.value,
                                                            degree: '', course: '', year: '', semester: ''
                                                        });
                                                    }}
                                                    required
                                                >
                                                    <option value="">Select Dept</option>
                                                    {departments.map(dept => (
                                                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* 2. Degree */}
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Degree</label>
                                                <select
                                                    className="input-field"
                                                    value={formData.degree || ''}
                                                    onChange={(e) => setFormData({ ...formData, degree: e.target.value, course: '', year: '', semester: '' })}
                                                    disabled={!formData.department}
                                                >
                                                    <option value="">Select Degree</option>
                                                    {degrees.map(deg => (
                                                        <option key={deg._id} value={deg._id}>{deg.name}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* 3. Course */}
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Course</label>
                                                <select
                                                    className="input-field"
                                                    value={formData.course || ''}
                                                    onChange={(e) => setFormData({ ...formData, course: e.target.value, year: '', semester: '' })}
                                                    disabled={!formData.degree}
                                                >
                                                    <option value="">Select Course</option>
                                                    {availableCourses.map(course => (
                                                        <option key={course._id} value={course._id}>{course.name}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* 4. Year */}
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Year</label>
                                                <select
                                                    className="input-field"
                                                    value={formData.year || ''}
                                                    onChange={(e) => setFormData({ ...formData, year: e.target.value, semester: '' })}
                                                    disabled={!formData.course}
                                                >
                                                    <option value="">Select Year</option>
                                                    {availableYears.map(y => (
                                                        <option key={y} value={y}>Year {y}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* 5. Semester */}
                                            <div className="space-y-1">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Semester</label>
                                                <select
                                                    className="input-field"
                                                    value={formData.semester || ''}
                                                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                                                    disabled={!formData.year}
                                                >
                                                    <option value="">Select Semester</option>
                                                    {availableSemesters.length > 0 ? (
                                                        availableSemesters.map(sem => (
                                                            <option key={sem} value={sem}>{sem === '1' || sem === '2' ? `Semester ${sem}` : sem}</option>
                                                        ))
                                                    ) : (
                                                        // Standardized values for Fee Management matching
                                                        <>
                                                            <option value="1">Semester 1</option>
                                                            <option value="2">Semester 2</option>
                                                        </>
                                                    )}
                                                </select>
                                            </div>
                                        </>
                                    ) : null}
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password {editingUser && '(New Password)'}</label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password || ''}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        placeholder={editingUser ? "Leave blank to keep current" : "Enter password"}
                                        className="input-field"
                                        required={!editingUser}
                                    />
                                </div>

                                <div className="flex items-center space-x-3 p-4 bg-primary-50 rounded-xl">
                                    <div className="w-12 h-6 bg-primary-200 rounded-full relative cursor-pointer flex items-center px-1">
                                        <div className="w-4 h-4 bg-primary-700 rounded-full"></div>
                                    </div>
                                    <div className="text-sm font-semibold text-primary-700">Set user as Active by default</div>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowAddModal(false);
                                            setEditingUser(null);
                                            setFormData({
                                                name: '',
                                                email: '',
                                                role: 'Student',
                                                department: '',
                                                degree: '',
                                                course: '',
                                                year: '',
                                                semester: '',
                                                status: 'Active'
                                            });
                                            setSubmitError('');
                                        }}
                                        className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 btn-primary"
                                        disabled={loading}
                                    >
                                        {editingUser ? 'Update User' : 'Create User'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default UserManagement;
