import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Briefcase, MapPin, Calendar, ExternalLink } from 'lucide-react';
import axios from 'axios';

const PlacementCell = () => {
    const [vacancies, setVacancies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        company: '',
        location: '',
        jobType: 'Full Time',
        description: '',
        deadline: '',
        applyLink: '',
        eligibility: { minCGPA: 0 }
    });

    const fetchVacancies = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/vacancies', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setVacancies(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching vacancies:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVacancies();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this vacancy?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`http://localhost:5000/api/vacancies/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchVacancies();
            } catch (error) {
                console.error('Error deleting vacancy:', error);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/vacancies', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowModal(false);
            setFormData({
                title: '',
                company: '',
                location: '',
                jobType: 'Full Time',
                description: '',
                deadline: '',
                applyLink: '',
                eligibility: { minCGPA: 0 }
            });
            fetchVacancies();
        } catch (error) {
            console.error('Error creating vacancy:', error);
            const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Failed to create vacancy';
            alert(`Error: ${errorMessage}`);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Placement Cell</h1>
                    <p className="text-slate-500">Manage job postings and vacancies</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-primary-700 transition"
                >
                    <Plus size={20} />
                    <span>Post Vacancy</span>
                </button>
            </div>

            {/* Vacancy List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <p>Loading...</p>
                ) : vacancies.map((vacancy) => (
                    <div key={vacancy._id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                                <Briefcase size={24} />
                            </div>
                            <button
                                onClick={() => handleDelete(vacancy._id)}
                                className="text-red-400 hover:text-red-600 p-1 hover:bg-red-50 rounded"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-1">{vacancy.title}</h3>
                        <p className="text-slate-600 font-medium mb-4">{vacancy.company}</p>

                        <div className="space-y-2 text-sm text-slate-500 mb-6">
                            <div className="flex items-center">
                                <MapPin size={16} className="mr-2" /> {vacancy.location}
                            </div>
                            <div className="flex items-center">
                                <Calendar size={16} className="mr-2" /> Deadline: {new Date(vacancy.deadline).toLocaleDateString()}
                            </div>
                        </div>

                        <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                            <span className="text-xs font-semibold px-2 py-1 bg-slate-100 text-slate-600 rounded-full">
                                {vacancy.jobType}
                            </span>
                            {vacancy.applyLink && (
                                <a
                                    href={vacancy.applyLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary-600 hover:text-primary-700 flex items-center text-sm font-medium"
                                >
                                    Apply <ExternalLink size={14} className="ml-1" />
                                </a>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">Post New Vacancy</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Job Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Company</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={formData.company}
                                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Job Type</label>
                                    <select
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={formData.jobType}
                                        onChange={(e) => setFormData({ ...formData, jobType: e.target.value })}
                                    >
                                        <option>Full Time</option>
                                        <option>Part Time</option>
                                        <option>Internship</option>
                                        <option>Contract</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Deadline</label>
                                    <input
                                        type="date"
                                        required
                                        min={new Date().toISOString().split('T')[0]}
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={formData.deadline}
                                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                                <textarea
                                    required
                                    rows="3"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                ></textarea>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Apply Link (Optional)</label>
                                <input
                                    type="url"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    value={formData.applyLink}
                                    onChange={(e) => setFormData({ ...formData, applyLink: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end space-x-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                                >
                                    Post Vacancy
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PlacementCell;
