import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, FileText, CheckCircle, XCircle, Clock, Send, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LeaveCommunication = () => {
  const { token } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [activeTab, setActiveTab] = useState('leave');
  const [formData, setFormData] = useState({
    leaveType: 'Sick Leave',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'leave') {
      fetchLeaves();
    }
  }, [activeTab]);

  const fetchLeaves = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/leaves/my-leaves', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setLeaves(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching leaves:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/leaves/apply', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFormData({
        leaveType: 'Sick Leave',
        startDate: '',
        endDate: '',
        reason: ''
      });
      fetchLeaves();
      alert('Leave application submitted successfully');
    } catch (error) {
      console.error('Error applying for leave:', error);
      alert('Failed to submit leave application');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved': return 'text-green-600 bg-green-50';
      case 'Rejected': return 'text-red-600 bg-red-50';
      default: return 'text-yellow-600 bg-yellow-50';
    }
  };

  return (
    <div className="space-y-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-slate-800">Leave & Communication</h1>

        {/* Tabs */}
        <div className="flex space-x-6 border-b mb-6 border-slate-200">
          <button
            onClick={() => setActiveTab('leave')}
            className={`pb-2 capitalize text-sm font-medium ${activeTab === 'leave'
              ? 'border-b-2 border-primary-600 text-primary-600'
              : 'text-slate-500 hover:text-slate-700'
              }`}
          >
            Leave Applications
          </button>
          {/* Placeholder tabs for future features */}
          <button className="pb-2 capitalize text-sm font-medium text-slate-400 cursor-not-allowed">
            Notifications (Coming Soon)
          </button>
        </div>

        {activeTab === 'leave' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Application Form */}
            <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-fit">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
                <FileText size={20} className="text-primary-600" />
                Apply for Leave
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Leave Type</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                    value={formData.leaveType}
                    onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                  >
                    <option>Sick Leave</option>
                    <option>Casual Leave</option>
                    <option>Emergency</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                    <input
                      type="date"
                      required
                      min={formData.startDate || new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Reason</label>
                  <textarea
                    required
                    rows="3"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  ></textarea>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition disabled:opacity-50 font-medium flex justify-center items-center gap-2"
                >
                  {loading ? 'Submitting...' : <><Send size={18} /> Submit Application</>}
                </button>
              </form>
            </div>

            {/* History List */}
            <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
                <Clock size={20} className="text-slate-500" />
                Application History
              </h2>
              <div className="space-y-4">
                {leaves.length > 0 ? leaves.map((leave) => (
                  <div key={leave._id} className="p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(leave.status)}`}>
                          {leave.status}
                        </span>
                        <h3 className="font-semibold text-slate-800">{leave.leaveType}</h3>
                      </div>
                      <span className="text-xs text-slate-500">Applied: {new Date(leave.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-slate-600 mb-2">{leave.reason}</p>
                    <div className="flex items-center text-xs text-slate-500 gap-4">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                      </div>
                      {leave.status === 'Rejected' && (
                        <span className="text-red-500 font-medium">Reason: {leave.rejectionReason}</span>
                      )}
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-12 flex flex-col items-center justify-center text-slate-400">
                    <FileText size={48} className="mb-4 opacity-20" />
                    <p>No leave applications found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaveCommunication;
