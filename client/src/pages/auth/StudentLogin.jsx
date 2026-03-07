import React from 'react';
import LoginLayout from '../../components/auth/LoginLayout';
import { GraduationCap } from 'lucide-react';

const StudentLogin = () => {
    return (
        <LoginLayout
            role="Student"
            accentColor="#1e40af"
            icon={GraduationCap}
            admissionField={true}
        />
    );
};

export default StudentLogin;
