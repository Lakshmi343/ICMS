import React from 'react';
import { UserCheck, Search, Filter, Mail, Phone, ExternalLink, Download } from 'lucide-react';

const AdmissionAdmin = () => {
    const applications = [
        { id: 'ADM-101', name: 'Alice Johnson', email: 'alice.j@mail.com', course: 'B.Tech CS', status: 'Pending Review', score: '92%' },
        { id: 'ADM-102', name: 'Bob Smith', email: 'bob.s@mail.com', course: 'BBA', status: 'Shortlisted', score: '85%' },
        { id: 'ADM-103', name: 'Charlie Davis', email: 'charlie.d@mail.com', course: 'B.Arch', status: 'Rejected', score: '62%' },
        { id: 'ADM-104', name: 'Diana Prince', email: 'diana.p@mail.com', course: 'B.Tech IT', status: 'Accepted', score: '95%' },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Admission Portal Management</h1>
                    <p className="text-slate-500">Review incoming applications and manage institutional admissions.</p>
                </div>
                <button className="btn-primary flex items-center space-x-2 px-6">
                    <Download size={20} />
                    <span>Export Reports</span>
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100">
                <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <select className="input-field w-auto text-sm font-bold bg-slate-50">
                            <option>Fall Semester 2026</option>
                            <option>Spring Semester 2027</option>
                        </select>
                        <div className="h-6 w-px bg-slate-100"></div>
                        <div className="text-sm font-medium text-slate-400 italic">Total Applications: 452</div>
                    </div>
                    <div className="flex items-center space-x-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input type="text" placeholder="Search applicant..." className="input-field pl-10" />
                        </div>
                        <button className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors">
                            <Filter size={20} />
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <tr>
                                <th className="px-6 py-4">ID</th>
                                <th className="px-6 py-4">Applicant</th>
                                <th className="px-6 py-4">Preferred Course</th>
                                <th className="px-6 py-4">Academic Score</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {applications.map((app) => (
                                <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 text-sm font-bold text-slate-400">{app.id}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-[10px]">{app.name.charAt(0)}</div>
                                            <div>
                                                <div className="text-sm font-bold text-slate-800">{app.name}</div>
                                                <div className="text-[10px] font-medium text-slate-400 italic">{app.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-slate-700">{app.course}</td>
                                    <td className="px-6 py-4 text-sm">
                                        <div className="flex items-center space-x-2">
                                            <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                <div className="h-full bg-primary-600" style={{ width: app.score }}></div>
                                            </div>
                                            <span className="font-bold text-slate-800 text-xs">{app.score}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded italic ${app.status === 'Accepted' ? 'bg-green-100 text-green-700' :
                                                app.status === 'Pending Review' ? 'bg-indigo-100 text-indigo-700' :
                                                    app.status === 'Shortlisted' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                            {app.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end space-x-2">
                                            <button className="p-1.5 text-slate-400 hover:text-primary-600"><ExternalLink size={16} /></button>
                                            <div className="h-4 w-px bg-slate-100 mx-1"></div>
                                            <button className="p-1.5 text-slate-400 hover:text-slate-600"><Mail size={16} /></button>
                                            <button className="p-1.5 text-slate-400 hover:text-slate-600"><Phone size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdmissionAdmin;
