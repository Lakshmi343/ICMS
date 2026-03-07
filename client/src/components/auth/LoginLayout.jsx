import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, User, GraduationCap, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LoginLayout = ({ role, accentColor, icon: Icon, admissionField = false, children }) => {
    const navigate = useNavigate();
    const { adminLogin, userLogin, isLoading, error, clearError } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        admissionNumber: ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        clearError();

        try {
            if (role === 'Admin') {
                await adminLogin({
                    email: formData.email,
                    password: formData.password
                });
                // Navigate to welcome page for admin too
                navigate('/welcome');
            } else {
                await userLogin({
                    email: formData.email,
                    password: formData.password
                });
                
                // Navigate to welcome page for all users
                navigate('/welcome');
            }
        } catch (err) {
            // Error is handled by AuthContext
        }
    };

    return (
        <div className={`min-h-screen flex items-center justify-center p-4 bg-slate-50 relative overflow-hidden`}>
            {/* Decorative Background */}
            <div className={`absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-20`} style={{ backgroundColor: accentColor }}></div>
            <div className={`absolute -bottom-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-10`} style={{ backgroundColor: accentColor }}></div>

            <div className="w-full max-w-md relative z-10">
                {/* Back Button */}
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center space-x-2 text-slate-500 hover:text-slate-800 mb-8 transition-colors group"
                >
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    <span className="text-sm font-medium">Back to Home</span>
                </button>

                {/* Login Card */}
                <div className="bg-white rounded-2xl shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                    <div className="p-8 pb-0 text-center">
                        <div className="inline-flex p-3 rounded-2xl bg-slate-50 mb-4" style={{ color: accentColor }}>
                            <Icon size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">{role} Login</h2>
                        <p className="text-slate-500 text-sm mt-2 font-medium">Please enter your credentials to continue</p>
                    </div>

                    <form className="p-8 space-y-5" onSubmit={handleSubmit}>
                        {/* Error Display */}
                        {error && (
                            <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-center space-x-2">
                                <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
                                <span className="text-sm text-red-700">{error}</span>
                            </div>
                        )}

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="name@college.edu"
                                    className="input-field pl-10"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        {admissionField && (
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Admission Number</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input
                                        type="text"
                                        name="admissionNumber"
                                        value={formData.admissionNumber}
                                        onChange={handleChange}
                                        placeholder="ADM-2026-XXXX"
                                        className="input-field pl-10"
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="space-y-1">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
                                <a href="#" className="text-xs font-semibold text-primary-600 hover:text-primary-700">Forgot Password?</a>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="input-field pl-10"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 rounded-xl font-bold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] mt-4 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                            style={{ backgroundColor: accentColor }}
                        >
                            {isLoading ? 'Signing In...' : 'Sign In'}
                        </button>
                    </form>

                    <div className="p-6 bg-slate-50 border-t border-slate-100 text-center">
                        <p className="text-sm text-slate-500">
                            {role === 'Student' ? 'New student? ' : 'Staff member? '}
                            <a href="#" className="font-bold text-slate-800 hover:underline">Contact Office</a>
                        </p>
                    </div>
                </div>

                {/* Footer info */}
                <p className="text-center mt-8 text-xs text-slate-400 font-medium">
                    Protected by Campus Shield Security System
                </p>
            </div>
        </div>
    );
};

export default LoginLayout;
