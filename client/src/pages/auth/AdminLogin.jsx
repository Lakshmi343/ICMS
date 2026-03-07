import React from 'react';
import LoginLayout from '../../components/auth/LoginLayout';
import { ShieldCheck } from 'lucide-react';

const AdminLogin = () => {
    return (
        <LoginLayout
            role="Admin"
            accentColor="#1e3a8a"
            icon={ShieldCheck}
        />
    );
};

export default AdminLogin;
