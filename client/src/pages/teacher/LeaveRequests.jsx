import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Check, X, Filter } from 'lucide-react';

const LeaveRequests = () => {
    const { token } = useAuth();
    const [leaves, setLeaves] = useState([]);
    const [filter, setFilter] = useState('Pending');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLeaves();
    }, [filter]);

    const fetchLeaves = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`http://localhost:5000/api/leaves?status=${filter}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setLeaves(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching leaves:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, status) => {
        const reason = status === 'Rejected' ? prompt('Enter reason for rejection:') : null;
        if (status === 'Rejected' && !reason) return;

        try {
            await axios.put(`http://localhost:5000/api/leaves/${id}/status`,
                { status, rejectionReason: reason },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchLeaves();
        } catch (error) {
            console.error('Error updating leave status:', error);
            alert('Failed to update status');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <h1 className="text-2xl font-bold text-slate-800">Student Leave Requests</h1>
                <div className="flex items-center gap-2">
                    <Filter size={20} className="text-slate-400" />
                    <select
                        className="border-none text-slate-600 focus:ring-0 bg-transparent font-medium"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="Pending">Pending Requests</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {loading ? (
                    <p className="col-span-full text-center py-10">Loading...</p>
                ) : leaves.length > 0 ? (
                    leaves.map((leave) => (
                        <div key={leave._id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col h-full">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-bold text-lg text-slate-800">{leave.student?.name || 'Unknown Student'}</h3>
                                    <p className="text-sm text-slate-500">{leave.student?.department?.name} • Year {leave.student?.year}</p>
                                </div>
                                <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded text-xs font-bold">{leave.leaveType}</span>
                            </div>

                            <div className="space-y-3 mb-6 flex-1">
                                <div className="p-3 bg-slate-50 rounded-lg text-sm">
                                    <p className="text-slate-600 font-medium mb-1">Reason:</p>
                                    <p className="text-slate-500 italic">"{leave.reason}"</p>
                                </div>
                                <div className="text-sm font-medium text-slate-500">
                                    Dates: <span className="text-slate-800">{new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}</span>
                                </div>
                            </div>

                            {filter === 'Pending' && (
                                <div className="flex gap-3 mt-auto pt-4 border-t border-slate-50">
                                    <button
                                        onClick={() => handleAction(leave._id, 'Approved')}
                                        className="flex-1 bg-green-50 text-green-600 py-2 rounded-lg font-semibold hover:bg-green-100 transition flex items-center justify-center gap-2"
                                    >
                                        <Check size={18} /> Approve
                                    </button>
                                    <button
                                        onClick={() => handleAction(leave._id, 'Rejected')}
                                        className="flex-1 bg-red-50 text-red-600 py-2 rounded-lg font-semibold hover:bg-red-100 transition flex items-center justify-center gap-2"
                                    >
                                        <X size={18} /> Reject
                                    </button>
                                </div>
                            )}
                            {filter !== 'Pending' && (
                                <div className={`text-center py-2 rounded-lg font-bold text-sm bg-slate-50 text-slate-500`}>
                                    Status: {leave.status}
                                </div>
                            )}
                        </div>
                    ))
                ) : (
                    <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-slate-200">
                        <p className="text-slate-400">No {filter.toLowerCase()} leave requests found</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeaveRequests;
