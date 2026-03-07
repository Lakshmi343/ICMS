import React from 'react';
import { Settings, Shield, Bell, Globe, Mail, Save, User, Laptop } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const SystemSettings = () => {
    const { user } = useAuth();

    return (
        <div className="space-y-8 animate-fade-in max-w-4xl">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">System Settings</h1>
                <p className="text-slate-500">Configure global platform behavior, security, and institutional details.</p>
            </div>

            <div className="space-y-6">
                {/* Profile Section */}
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <div className="flex items-center space-x-3 mb-8">
                        <div className="p-2 bg-slate-900 text-white rounded-xl"><User size={20} /></div>
                        <h3 className="text-lg font-black text-slate-800 italic uppercase tracking-wider">Account Profile</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Display Name</label>
                            <input type="text" className="input-field italic" defaultValue={user?.name || "User"} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Email Address</label>
                            <input type="email" className="input-field italic" defaultValue={user?.email || "user@icms.college"} />
                        </div>
                    </div>
                </div>

                {/* Institution Section - Admin Only */}
                {user?.role === 'SuperAdmin' && (
                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                        <div className="flex items-center space-x-3 mb-8">
                            <div className="p-2 bg-primary-700 text-white rounded-xl"><Laptop size={20} /></div>
                            <h3 className="text-lg font-black text-slate-800 italic uppercase tracking-wider">Institutional Branding</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">College Name</label>
                                <input type="text" className="input-field italic" defaultValue="ICMS University" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Theme Color</label>
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 rounded-xl bg-primary-700 border border-slate-200"></div>
                                    <span className="text-sm font-bold text-slate-700 italic">Primary Indigo (#1d4ed8)</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Notifications & Security */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                        <div className="flex items-center space-x-3 mb-6">
                            <Bell size={20} className="text-slate-400" />
                            <h3 className="text-sm font-bold text-slate-800 uppercase italic">Email Alerts</h3>
                        </div>
                        <div className="space-y-4">
                            {[
                                "Admission Notifications",
                                "System Health Warnings",
                                "Weekly Statistical Reports"
                            ].map((item, i) => (
                                <div key={i} className="flex justify-between items-center group cursor-pointer">
                                    <span className="text-sm font-medium text-slate-600 transition-colors group-hover:text-primary-700">{item}</span>
                                    <div className="w-10 h-5 bg-primary-600 rounded-full flex items-center justify-end px-1 shadow-inner"><div className="w-3 h-3 bg-white rounded-full"></div></div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                        <div className="flex items-center space-x-3 mb-6">
                            <Shield size={20} className="text-slate-400" />
                            <h3 className="text-sm font-bold text-slate-800 uppercase italic">Security Shield</h3>
                        </div>
                        <div className="space-y-4">
                            {[
                                "Two-Factor Auth",
                                "Automatic Session Logout",
                                "IP Restriction Policy"
                            ].map((item, i) => (
                                <div key={i} className="flex justify-between items-center group cursor-pointer">
                                    <span className="text-sm font-medium text-slate-600 transition-colors group-hover:text-primary-700">{item}</span>
                                    <div className="w-10 h-5 bg-slate-200 rounded-full flex items-center justify-start px-1 shadow-inner"><div className="w-3 h-3 bg-white rounded-full"></div></div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-8 border-t border-slate-100 flex justify-end space-x-4">
                <button className="px-8 py-3 rounded-2xl border border-slate-200 font-bold text-slate-500 hover:bg-slate-50 transition-all italic">Discard Changes</button>
                <button className="px-10 py-3 rounded-2xl bg-primary-700 text-white font-bold flex items-center space-x-3 shadow-xl shadow-primary-700/30 hover:-translate-y-1 transition-all">
                    <Save size={20} />
                    <span>Apply Settings</span>
                </button>
            </div>
        </div>
    );
};

export default SystemSettings;
