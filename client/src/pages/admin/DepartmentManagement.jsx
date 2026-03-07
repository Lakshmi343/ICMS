import React, { useState, useEffect } from 'react';
import { Search, Plus, BookOpen, Users, MoreVertical, Edit, Trash2, Layers, GraduationCap, AlertCircle, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAcademic } from '../../hooks/useApi';

const AcademicManagement = () => {
    const { token } = useAuth();
    const {
        loading, error, departments, degrees, courses,
        fetchDepartments, createDepartment, fetchDegrees, createDegree, fetchCourses, createCourse
    } = useAcademic(token);

    const [activeTab, setActiveTab] = useState('departments');
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({});

    useEffect(() => {
        if (token) {
            fetchDepartments();
            fetchDegrees();
            fetchCourses();
        }
    }, [token]);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            if (activeTab === 'departments') await createDepartment(formData);
            if (activeTab === 'degrees') await createDegree(formData);
            if (activeTab === 'courses') await createCourse(formData);
            setShowModal(false);
            setFormData({});
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Academic Structure</h1>
                    <p className="text-slate-500">Manage departments, degrees, and courses.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="btn-primary flex items-center space-x-2 px-6 shadow-lg shadow-primary-700/20"
                >
                    <Plus size={20} />
                    <span>Add {activeTab.slice(0, -1)}</span>
                </button>
            </div>

            {/* Tabs */}
            <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-fit">
                {['departments', 'degrees', 'courses'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-lg text-sm font-bold capitalize transition-all ${activeTab === tab
                                ? 'bg-white text-primary-600 shadow-sm'
                                : 'text-slate-500 hover:text-primary-600'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            {loading ? (
                <div className="p-8 text-center text-slate-500">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* DEPARTMENTS VIEW */}
                    {activeTab === 'departments' && departments.map((dept) => (
                        <div key={dept._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-primary-50 rounded-full -mr-12 -mt-12 group-hover:bg-primary-100 transition-colors"></div>
                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="bg-primary-100 text-primary-700 p-3 rounded-xl">
                                        <BuildingIcon />
                                    </div>
                                    <div className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded italic uppercase">{dept.code}</div>
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-1">{dept.name}</h3>
                                <div className="text-sm font-medium text-slate-400 mb-4">Head: {dept.head || 'Not Assigned'}</div>
                                <div className="flex items-center space-x-1.5 text-xs font-bold text-green-600">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                                    <span>{dept.status}</span>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* DEGREES VIEW */}
                    {activeTab === 'degrees' && degrees.map((degree) => (
                        <div key={degree._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-purple-50 text-purple-600 rounded-xl"><GraduationCap size={24} /></div>
                                <span className="text-xs font-bold bg-purple-50 text-purple-600 px-2 py-1 rounded uppercase">{degree.code}</span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">{degree.name}</h3>
                        </div>
                    ))}

                    {/* COURSES VIEW */}
                    {activeTab === 'courses' && courses.map((course) => (
                        <div key={course._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><BookOpen size={24} /></div>
                                <span className="text-xs font-bold bg-indigo-50 text-indigo-600 px-2 py-1 rounded uppercase">{course.code}</span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-1">{course.name}</h3>
                            <div className="text-sm text-slate-500 mb-3 block">
                                <span className="font-semibold">{course.department?.code}</span> • {course.degreeType?.code}
                            </div>
                            <div className="flex gap-2">
                                <span className="px-2 py-1 bg-slate-100 rounded text-xs text-slate-600">{course.durationYears} Years</span>
                                <span className="px-2 py-1 bg-slate-100 rounded text-xs text-slate-600">{course.durationYears * 2} Semesters</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
                    <div className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scale-up">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-slate-900 capitalize">Add {activeTab.slice(0, -1)}</h3>
                            <button onClick={() => setShowModal(false)}><XCircle className="text-slate-400 hover:text-slate-600" /></button>
                        </div>
                        <form onSubmit={handleCreate} className="p-6 space-y-4">
                            {/* Dynamic Fields based on Active Tab */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Name</label>
                                <input className="input-field" required value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder={`e.g. ${activeTab === 'departments' ? 'Computer Science' : activeTab === 'degrees' ? 'Undergraduate' : 'B.Tech'}`} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Code</label>
                                <input className="input-field" required value={formData.code || ''} onChange={e => setFormData({ ...formData, code: e.target.value })} placeholder={`e.g. ${activeTab === 'departments' ? 'CSE' : activeTab === 'degrees' ? 'UG' : 'BTECH'}`} />
                            </div>

                            {activeTab === 'departments' && (
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Head of Department</label>
                                    <input className="input-field" value={formData.head || ''} onChange={e => setFormData({ ...formData, head: e.target.value })} placeholder="e.g. Dr. Smith" />
                                </div>
                            )}

                            {activeTab === 'courses' && (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-slate-500 uppercase">Department</label>
                                            <select className="input-field" required value={formData.department || ''} onChange={e => setFormData({ ...formData, department: e.target.value })}>
                                                <option value="">Select Dept</option>
                                                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-slate-500 uppercase">Degree Type</label>
                                            <select className="input-field" required value={formData.degreeType || ''} onChange={e => setFormData({ ...formData, degreeType: e.target.value })}>
                                                <option value="">Select Degree</option>
                                                {degrees.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Duration (Years)</label>
                                        <input type="number" className="input-field" required min="1" max="6" value={formData.durationYears || ''} onChange={e => setFormData({ ...formData, durationYears: parseInt(e.target.value) })} />
                                    </div>
                                </>
                            )}

                            <button type="submit" className="btn-primary w-full mt-4">Create</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const BuildingIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><path d="M9 22v-4h6v4"></path><path d="M8 6h.01"></path><path d="M16 6h.01"></path><path d="M8 10h.01"></path><path d="M16 10h.01"></path><path d="M8 14h.01"></path><path d="M16 14h.01"></path><path d="M8 18h.01"></path><path d="M16 18h.01"></path></svg>
);

export default AcademicManagement;

