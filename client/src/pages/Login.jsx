import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { userLogin, isLoading, error, clearError } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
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
      const response = await userLogin({
        email: formData.email,
        password: formData.password
      });

      // Redirect based on user role
      if (response.user.role === 'Student') {
        navigate('/student/dashboard');
      } else if (response.user.role === 'Teacher') {
        navigate('/teacher/dashboard');
      } else if (response.user.role === 'HOD') {
        navigate('/hod/dashboard');
      } else if (response.user.role === 'Principal') {
        navigate('/principal/dashboard');
      } else if (response.user.role === 'PlacementOfficer') {
        navigate('/placement/dashboard');
      } else if (response.user.role === 'Accounts') {
        navigate('/admin/fees');
      } else {
        navigate('/welcome');
      }
    } catch (err) {
      // Error is handled by AuthContext
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">User Login</h1>
          <p className="text-gray-600">Sign in to your account</p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-center space-x-2 mb-6">
            <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
            <span className="text-sm text-red-700">{error}</span>
          </div>
        )}

        <form className="space-y-5" onSubmit={handleSubmit}>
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
            style={{ backgroundColor: '#3B82F6' }}
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500 mb-2">
            Student and Staff Login
          </p>
          <div className="space-y-1">
            <p className="text-xs text-gray-400">
              Are you an administrator? <a href="/admin/login" className="text-blue-600 hover:text-blue-700">Admin Login</a>
            </p>
            <p className="text-xs text-gray-400">
              First time? <a href="/setup" className="text-blue-600 hover:text-blue-700">Setup System</a>
            </p>
          </div>
        </div>

        {/* Demo Credentials */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs font-semibold text-gray-700 mb-2">Demo Credentials:</p>
          <div className="space-y-1 text-xs text-gray-600">
            <p><strong>Student:</strong> john@college.edu / password123</p>
            <p><strong>Teacher:</strong> jane@college.edu / password123</p>
            <p><strong>HOD:</strong> smith.hod@college.edu / password123</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
