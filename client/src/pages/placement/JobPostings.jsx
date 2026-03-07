import React, { useState } from 'react';
import { Plus, Search, MapPin, Building, Calendar, Edit, Trash2 } from 'lucide-react';

const JobPostings = () => {
    // Mock Data
    const jobs = [
        { id: 1, title: 'Junior Developer', company: 'Tech Corp', location: 'Bangalore', type: 'Full Time', posted: '2024-02-10' },
        { id: 2, title: 'Intern', company: 'Startup Inc', location: 'Remote', type: 'Internship', posted: '2024-02-12' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Job Postings</h1>
                    <p className="text-gray-500">Manage recruitment opportunities</p>
                </div>
                <button className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
                    <Plus className="w-4 h-4" />
                    <span>Post New Job</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jobs.map((job) => (
                    <div key={job.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                <Building className="w-6 h-6 text-gray-500" />
                            </div>
                            <div className="flex space-x-2">
                                <button className="p-1 text-gray-400 hover:text-blue-600"><Edit className="w-4 h-4" /></button>
                                <button className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                            </div>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">{job.title}</h3>
                        <p className="text-gray-600 text-sm mb-4">{job.company}</p>

                        <div className="space-y-2 text-sm text-gray-500">
                            <div className="flex items-center"><MapPin className="w-4 h-4 mr-2" /> {job.location}</div>
                            <div className="flex items-center"><Calendar className="w-4 h-4 mr-2" /> Posted: {job.posted}</div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">{job.type}</span>
                            <button className="text-indigo-600 text-sm font-medium hover:text-indigo-800">View Applicants</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default JobPostings;
