import React, { useState } from 'react';
import LoginLayout from '../../components/auth/LoginLayout';
import { Users } from 'lucide-react';

const StaffLogin = () => {
    const roles = ['Teacher', 'HOD', 'PlacementOfficer', 'Principal'];
    const [selectedRole, setSelectedRole] = useState('Teacher');

    return (
        <div className="relative">
            <LoginLayout
                role={selectedRole}
                accentColor="#0f172a"
                icon={Users}
            />
            {/* Role Picker (Mini) */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white px-4 py-2 rounded-full shadow-lg border border-slate-100 flex items-center space-x-1 z-50">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mr-2">Role:</span>
                {roles.map((r) => (
                    <button
                        key={r}
                        onClick={() => setSelectedRole(r)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${selectedRole === r
                                ? 'bg-slate-900 text-white shadow-md'
                                : 'text-slate-500 hover:bg-slate-50'
                            }`}
                    >
                        {r}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default StaffLogin;
