import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Shield, GraduationCap, Award, Crown, Briefcase } from 'lucide-react';

const Welcome = () => {
  const { user, logout } = useAuth();

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Admin':
        return <Shield className="w-8 h-8" />;
      case 'Student':
        return <GraduationCap className="w-8 h-8" />;
      case 'Teacher':
        return <Award className="w-8 h-8" />;
      case 'HOD':
        return <Crown className="w-8 h-8" />;
      case 'Principal':
        return <Crown className="w-8 h-8" />;
      case 'PlacementOfficer':
        return <Briefcase className="w-8 h-8" />;
      default:
        return <User className="w-8 h-8" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'Admin':
        return 'bg-red-100 text-red-600';
      case 'Student':
        return 'bg-blue-100 text-blue-600';
      case 'Teacher':
        return 'bg-green-100 text-green-600';
      case 'HOD':
        return 'bg-purple-100 text-purple-600';
      case 'Principal':
        return 'bg-yellow-100 text-yellow-600';
      case 'PlacementOfficer':
        return 'bg-indigo-100 text-indigo-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getWelcomeMessage = (role) => {
    switch (role) {
      case 'Admin':
        return 'Welcome to ICMS Admin Panel';
      case 'Student':
        return 'Welcome to ICMS Student Portal';
      case 'Teacher':
        return 'Welcome to ICMS Faculty Portal';
      case 'HOD':
        return 'Welcome to ICMS Department Portal';
      case 'Principal':
        return 'Welcome to ICMS Principal Portal';
      case 'PlacementOfficer':
        return 'Welcome to ICMS Placement Portal';
      default:
        return 'Welcome to ICMS';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">ICMS</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {user.email}
              </span>
              <button
                onClick={logout}
                className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          {/* Role Icon */}
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${getRoleColor(user.role)}`}>
            {getRoleIcon(user.role)}
          </div>

          {/* Welcome Message */}
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {getWelcomeMessage(user.role)}
          </h2>

          {/* User Info */}
          <div className="space-y-4 mb-8">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">Username</div>
              <div className="text-lg font-semibold text-gray-900">
                {user.name || user.username}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">Role</div>
              <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(user.role)}`}>
                {getRoleIcon(user.role)}
                <span>{user.role}</span>
              </div>
            </div>

            {user.email && (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Email</div>
                <div className="text-sm font-medium text-gray-900">
                  {user.email}
                </div>
              </div>
            )}

            {user.department && (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Department</div>
                <div className="text-sm font-medium text-gray-900">
                  {typeof user.department === 'object' ? user.department.name : user.department}
                </div>
              </div>
            )}

            {user.role === 'Teacher' && user.subjects && user.subjects.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-2 font-bold">Assigned Subjects</div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {user.subjects.map((sub, idx) => (
                    <span key={idx} className="px-3 py-1 bg-primary-100 text-primary-700 text-xs font-bold rounded-full border border-primary-200">
                      {typeof sub === 'object' ? sub.name : sub}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {user.status && (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Status</div>
                <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${user.status === 'Active'
                    ? 'bg-green-100 text-green-600'
                    : 'bg-red-100 text-red-600'
                  }`}>
                  <div className={`w-2 h-2 rounded-full ${user.status === 'Active'
                      ? 'bg-green-600'
                      : 'bg-red-600'
                    }`}></div>
                  <span>{user.status}</span>
                </div>
              </div>
            )}
          </div>

          {/* Success Message */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
              <span className="text-sm text-green-700">
                Login successful! You are now authenticated.
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Refresh Page
            </button>
            <button
              onClick={logout}
              className="w-full px-4 py-2 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Welcome;
