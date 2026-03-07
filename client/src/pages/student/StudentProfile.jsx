import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Calendar,
    BookOpen,
    Award,
    Clock,
    Save,
    Lock,
    Edit2
} from 'lucide-react';

const StudentProfile = () => {
    const { user, userLogin } = useAuth(); // Assuming userLogin can be used to update context, or I need to dispatch LOAD_USER_SUCCESS
    // Actually context update might need manual work or reload. 
    // ApiService.updateMyProfile returns the updated user. I should probably reload user.
    // But useAuth doesn't expose a 'setUser' easily unless I use dispatch.
    // I will check AuthContext again. It exposes 'user' and 'userLogin'.
    // I might need to reload page or just update local state if context doesn't update.
    // Wait, AuthContext has 'dispatch' inside but doesn't expose it.
    // But it runs loadUser on mount.

    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        address: user?.address || '',
        gender: user?.gender || '',
        dob: user?.dob ? new Date(user.dob).toISOString().split('T')[0] : '',
        fatherName: user?.fatherName || '',
        motherName: user?.motherName || '',
        bloodGroup: user?.bloodGroup || '',
        previousSchool: user?.previousSchool || '',
        previousBoard: user?.previousBoard || '',
        tenthPercentage: user?.tenthPercentage || '',
        twelfthPercentage: user?.twelfthPercentage || '',
        password: '',
        confirmPassword: ''
    });

    const [files, setFiles] = useState({
        tenthCertificate: null,
        twelfthCertificate: null,
        idProof: null
    });

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const formatDate = (dateString, showTime = true) => {
        if (!dateString) return 'N/A';
        const options = {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        };
        if (showTime) {
            options.hour = '2-digit';
            options.minute = '2-digit';
        }
        return new Date(dateString).toLocaleDateString('en-US', options);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        if (e.target.multiple) {
            setFiles({ ...files, [e.target.name]: Array.from(e.target.files) });
        } else {
            setFiles({ ...files, [e.target.name]: e.target.files[0] });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        if (formData.password && formData.password !== formData.confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' });
            setLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('token');

            const data = new FormData();
            Object.keys(formData).forEach(key => {
                if (formData[key]) data.append(key, formData[key]);
            });

            Object.keys(files).forEach(key => {
                if (files[key]) {
                    if (Array.isArray(files[key])) {
                        files[key].forEach(file => data.append(key, file));
                    } else {
                        data.append(key, files[key]);
                    }
                }
            });

            const response = await ApiService.updateStudentProfileWithDocs(token, data);

            setMessage({ type: 'success', text: 'Profile updated and sent for verification' });
            setIsEditing(false);

            setTimeout(() => {
                window.location.reload();
            }, 1500);

        } catch (error) {
            setMessage({ type: 'error', text: error.message || 'Failed to update profile' });
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Verified': return 'bg-green-100 text-green-700 border-green-200';
            case 'Rejected': return 'bg-red-100 text-red-700 border-red-200';
            case 'Pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-gray-500 font-medium">Verification Status:</span>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getStatusColor(user?.profileVerificationStatus)}`}>
                            {user?.profileVerificationStatus || 'Not Submitted'}
                        </span>
                    </div>
                </div>
                <button
                    onClick={() => setIsEditing(!isEditing)}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all shadow-sm ${isEditing
                        ? 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                        : 'bg-primary-600 text-white hover:bg-primary-700 transform hover:-translate-y-0.5'
                        }`}
                >
                    {isEditing ? (
                        <>Cancel Edit</>
                    ) : (
                        <>
                            <Edit2 size={18} />
                            Edit Profile
                        </>
                    )}
                </button>
            </div>

            {user?.verificationComments && user?.profileVerificationStatus === 'Rejected' && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-800">
                    <p className="text-sm font-bold flex items-center gap-2">
                        <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                        Rejection Reason:
                    </p>
                    <p className="text-sm mt-1 ml-4 italic">"{user.verificationComments}"</p>
                </div>
            )}

            {message.text && (
                <div className={`p-4 rounded-xl font-medium animate-slide-in shadow-sm ${message.type === 'error' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'
                    }`}>
                    {message.text}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {/* Personal Details Section */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                        <h2 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary-100 text-primary-600">
                                <User size={20} />
                            </div>
                            Personal Information
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Full Name</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="input-field"
                                            required
                                        />
                                    ) : (
                                        <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-700 font-bold">
                                            {user?.name}
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Email Address</label>
                                    <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-400 flex items-center gap-3 cursor-not-allowed italic">
                                        <Mail size={16} />
                                        {user?.email}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Phone Number</label>
                                    {isEditing ? (
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            placeholder="e.g. +1 234 567 8900"
                                            className="input-field"
                                        />
                                    ) : (
                                        <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-700 flex items-center gap-3 font-bold">
                                            <Phone size={16} className="text-slate-300" />
                                            {user?.phone || 'Not provided'}
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Date of Birth</label>
                                    {isEditing ? (
                                        <input
                                            type="date"
                                            name="dob"
                                            value={formData.dob}
                                            onChange={handleChange}
                                            className="input-field"
                                        />
                                    ) : (
                                        <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-700 flex items-center gap-3 font-bold">
                                            <Calendar size={16} className="text-slate-300" />
                                            {user?.dob ? formatDate(user.dob, false) : 'Not provided'}
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Gender</label>
                                    {isEditing ? (
                                        <select
                                            name="gender"
                                            value={formData.gender}
                                            onChange={handleChange}
                                            className="input-field"
                                        >
                                            <option value="">Select Gender</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    ) : (
                                        <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-700 font-bold">
                                            {user?.gender || 'Not provided'}
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Blood Group</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="bloodGroup"
                                            value={formData.bloodGroup}
                                            onChange={handleChange}
                                            placeholder="e.g. O+"
                                            className="input-field"
                                        />
                                    ) : (
                                        <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-700 font-bold">
                                            {user?.bloodGroup || 'Not provided'}
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Father's Name</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="fatherName"
                                            value={formData.fatherName}
                                            onChange={handleChange}
                                            className="input-field"
                                        />
                                    ) : (
                                        <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-700 font-bold">
                                            {user?.fatherName || 'Not provided'}
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Mother's Name</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="motherName"
                                            value={formData.motherName}
                                            onChange={handleChange}
                                            className="input-field"
                                        />
                                    ) : (
                                        <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-700 font-bold">
                                            {user?.motherName || 'Not provided'}
                                        </div>
                                    )}
                                </div>

                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Permanent Address</label>
                                    {isEditing ? (
                                        <textarea
                                            name="address"
                                            value={formData.address}
                                            onChange={handleChange}
                                            placeholder="Enter your full residential address"
                                            rows="3"
                                            className="input-field py-3"
                                        />
                                    ) : (
                                        <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-700 flex items-start gap-3 min-h-[5rem] font-medium leading-relaxed">
                                            <MapPin size={16} className="text-slate-300 mt-1 flex-shrink-0" />
                                            {user?.address || 'Not provided'}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Academic History Section */}
                            <div className="border-t border-slate-50 pt-8">
                                <h2 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-amber-100 text-amber-600">
                                        <BookOpen size={20} />
                                    </div>
                                    Academic History
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Previous School/College</label>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                name="previousSchool"
                                                value={formData.previousSchool}
                                                onChange={handleChange}
                                                className="input-field"
                                            />
                                        ) : (
                                            <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-700 font-bold">
                                                {user?.previousSchool || 'Not provided'}
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Examination Board</label>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                name="previousBoard"
                                                value={formData.previousBoard}
                                                onChange={handleChange}
                                                className="input-field"
                                            />
                                        ) : (
                                            <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-700 font-bold">
                                                {user?.previousBoard || 'Not provided'}
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">10th Score (%)</label>
                                        {isEditing ? (
                                            <input
                                                type="number"
                                                step="0.01"
                                                name="tenthPercentage"
                                                value={formData.tenthPercentage}
                                                onChange={handleChange}
                                                className="input-field"
                                            />
                                        ) : (
                                            <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-700 font-bold">
                                                {user?.tenthPercentage ? `${user.tenthPercentage}%` : 'Not provided'}
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">12th Score (%)</label>
                                        {isEditing ? (
                                            <input
                                                type="number"
                                                step="0.01"
                                                name="twelfthPercentage"
                                                value={formData.twelfthPercentage}
                                                onChange={handleChange}
                                                className="input-field"
                                            />
                                        ) : (
                                            <div className="p-3.5 bg-slate-50 border border-transparent rounded-xl text-slate-700 font-bold">
                                                {user?.twelfthPercentage ? `${user.twelfthPercentage}%` : 'Not provided'}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Document Uploads Section */}
                            <div className="border-t border-slate-50 pt-8">
                                <h2 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-indigo-100 text-indigo-600">
                                        <Award size={20} />
                                    </div>
                                    Required Documents
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">10th Certificate</label>
                                        {isEditing ? (
                                            <div className="relative">
                                                <input
                                                    type="file"
                                                    name="tenthCertificate"
                                                    onChange={handleFileChange}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                />
                                                <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 flex flex-col items-center justify-center text-center">
                                                    <span className="text-xs font-bold text-slate-500">{files.tenthCertificate ? files.tenthCertificate.name : 'Choose File'}</span>
                                                    <span className="text-[10px] text-slate-400 mt-1">PDF or Image</span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="p-4 border-2 border-slate-50 rounded-xl flex items-center justify-center">
                                                {user?.documents?.tenthCertificate ? (
                                                    <a href={`http://localhost:5000/${user.documents.tenthCertificate}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-primary-600 hover:underline">View Document</a>
                                                ) : (
                                                    <span className="text-xs text-slate-400 font-medium">Not Uploaded</span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">12th Certificate</label>
                                        {isEditing ? (
                                            <div className="relative">
                                                <input
                                                    type="file"
                                                    name="twelfthCertificate"
                                                    onChange={handleFileChange}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                />
                                                <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 flex flex-col items-center justify-center text-center">
                                                    <span className="text-xs font-bold text-slate-500">{files.twelfthCertificate ? files.twelfthCertificate.name : 'Choose File'}</span>
                                                    <span className="text-[10px] text-slate-400 mt-1">PDF or Image</span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="p-4 border-2 border-slate-50 rounded-xl flex items-center justify-center">
                                                {user?.documents?.twelfthCertificate ? (
                                                    <a href={`http://localhost:5000/${user.documents.twelfthCertificate}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-primary-600 hover:underline">View Document</a>
                                                ) : (
                                                    <span className="text-xs text-slate-400 font-medium">Not Uploaded</span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">ID Proof</label>
                                        {isEditing ? (
                                            <div className="relative">
                                                <input
                                                    type="file"
                                                    name="idProof"
                                                    onChange={handleFileChange}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                />
                                                <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 flex flex-col items-center justify-center text-center">
                                                    <span className="text-xs font-bold text-slate-500">{files.idProof ? files.idProof.name : 'Choose File'}</span>
                                                    <span className="text-[10px] text-slate-400 mt-1">Aadhar/Passport</span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="p-4 border-2 border-slate-50 rounded-xl flex items-center justify-center">
                                                {user?.documents?.idProof ? (
                                                    <a href={`http://localhost:5000/${user.documents.idProof}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-primary-600 hover:underline">View Document</a>
                                                ) : (
                                                    <span className="text-xs text-slate-400 font-medium">Not Uploaded</span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Extra Certifications</label>
                                        {isEditing ? (
                                            <div className="relative">
                                                <input
                                                    type="file"
                                                    name="otherCertificates"
                                                    multiple
                                                    onChange={handleFileChange}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                />
                                                <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 flex flex-col items-center justify-center text-center">
                                                    <span className="text-xs font-bold text-slate-500">
                                                        {files.otherCertificates ? `${files.otherCertificates.length} files selected` : 'Choose Files'}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400 mt-1">Extra Achievements</span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="p-4 border-2 border-slate-50 rounded-xl flex flex-col items-center gap-1">
                                                {user?.documents?.otherCertificates?.length > 0 ? (
                                                    user.documents.otherCertificates.map((cert, idx) => (
                                                        <a key={idx} href={`http://localhost:5000/${cert}`} target="_blank" rel="noreferrer" className="text-[10px] font-bold text-primary-600 hover:underline">Cert {idx + 1}</a>
                                                    ))
                                                ) : (
                                                    <span className="text-xs text-slate-400 font-medium">None</span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>


                            {isEditing && (
                                <>
                                    <div className="border-t border-slate-50 pt-8">
                                        <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2">
                                            <div className="p-1.5 rounded bg-slate-100">
                                                <Lock size={16} className="text-slate-500" />
                                            </div>
                                            Security Settings <span className="text-xs font-normal text-slate-400 ml-2">(Optional)</span>
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">New Password</label>
                                                <input
                                                    type="password"
                                                    name="password"
                                                    value={formData.password}
                                                    onChange={handleChange}
                                                    minLength="6"
                                                    placeholder="Keep empty to leave unchanged"
                                                    className="input-field"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Confirm New Password</label>
                                                <input
                                                    type="password"
                                                    name="confirmPassword"
                                                    value={formData.confirmPassword}
                                                    onChange={handleChange}
                                                    placeholder="Must match new password"
                                                    className="input-field"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            {isEditing && (
                                <div className="mt-12 flex justify-end gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(false)}
                                        className="px-8 py-3 bg-white text-slate-600 font-bold rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all shadow-sm"
                                    >
                                        Discard Changes
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="bg-primary-600 text-white px-10 py-3 rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg hover:shadow-primary-200 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                                    >
                                        {loading ? (
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        ) : (
                                            <>
                                                <Save size={18} />
                                                Submit for Verification
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </form>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                        <h2 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-emerald-100 text-emerald-600">
                                <Award size={20} />
                            </div>
                            Academic Program
                        </h2>

                        <div className="space-y-8">
                            <div className="flex items-start gap-4">
                                <div className="mt-1 p-2 rounded-xl bg-slate-50 text-slate-400 border border-slate-100">
                                    <BookOpen size={20} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Degree & Course</p>
                                    <p className="text-slate-800 font-bold leading-tight">
                                        {user?.degree?.name || 'N/A'} in {user?.course?.name || 'N/A'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="mt-1 p-2 rounded-xl bg-slate-50 text-slate-400 border border-slate-100">
                                    <Calendar size={20} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Current Academic Level</p>
                                    <p className="text-slate-800 font-bold">
                                        Year {user?.year || 1}, {user?.semester === '1' || user?.semester === '2' ? `Semester ${user.semester}` : (user?.semester || 'Semester 1')}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="mt-1 p-2 rounded-xl bg-slate-50 text-slate-400 border border-slate-100">
                                    <Clock size={20} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Admission Date</p>
                                    <p className="text-slate-800 font-bold">
                                        {formatDate(user?.createdAt)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-900 rounded-3xl shadow-2xl p-8 text-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 rounded-full -mr-16 -mt-16 blur-2xl transition-all group-hover:bg-primary-500/20"></div>
                        <h3 className="font-bold text-lg mb-8 flex items-center justify-between">
                            Student Digital ID
                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center transition-all group-hover:scale-110">
                                <Award size={14} className="text-primary-400" />
                            </div>
                        </h3>
                        <div className="space-y-6 border-l-2 border-primary-500/30 pl-6">
                            <div className="space-y-1">
                                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em]">Institutional ID</p>
                                <p className="font-mono text-xl font-bold tracking-wider text-primary-400">{user?.studentId || 'NOT ASSIGNED'}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4 pt-4">
                                <div>
                                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em]">Issued On</p>
                                    <p className="text-sm font-bold text-slate-300">Jan 2026</p>
                                </div>
                                <div>
                                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em]">Valid Thru</p>
                                    <p className="text-sm font-bold text-slate-300">Dec 2030</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentProfile;
