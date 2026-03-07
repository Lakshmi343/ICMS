import React, { useState } from 'react';
import {
    Book,
    FileText,
    Users,
    Upload,
    Plus,
    Calendar,
    MoreVertical,
    Download,
    Trash2,
    Edit
} from 'lucide-react';

const ClassroomManager = () => {
    const [activeTab, setActiveTab] = useState('resources');
    const [selectedClass, setSelectedClass] = useState('cs-a');

    // Mock Data
    const classes = [
        { id: 'cs-a', name: 'Data Structures', code: 'CS301', section: 'A' },
        { id: 'cs-b', name: 'DBMS', code: 'CS302', section: 'B' },
    ];

    const resources = [
        { id: 1, title: 'Lecture 1: Introduction to Trees', type: 'PDF', size: '2.4 MB', date: '2024-02-01' },
        { id: 2, title: 'Binary Search Tree Notes', type: 'DOCX', size: '1.1 MB', date: '2024-02-03' },
        { id: 3, title: 'Week 1 Practice Problems', type: 'PDF', size: '0.8 MB', date: '2024-02-04' },
    ];

    const assignments = [
        { id: 1, title: 'BST Implementation', dueDate: '2024-02-10', totalMarks: 20, submissions: 45, total: 60 },
        { id: 2, title: 'AVL Tree Analysis', dueDate: '2024-02-15', totalMarks: 15, submissions: 12, total: 60 },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Classroom Management</h1>
                    <p className="text-gray-500">Manage course materials and assignments</p>
                </div>
                <div className="flex items-center space-x-4">
                    <select
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                    >
                        {classes.map(cls => (
                            <option key={cls.id} value={cls.id}>{cls.name} ({cls.section})</option>
                        ))}
                    </select>
                    <button className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                        <Plus className="w-4 h-4" />
                        <span>Create New</span>
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="border-b border-gray-200">
                    <nav className="flex space-x-8 px-6" aria-label="Tabs">
                        {[
                            { id: 'resources', label: 'Resources', icon: Book },
                            { id: 'assignments', label: 'Assignments', icon: FileText },
                            { id: 'students', label: 'Students', icon: Users },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id
                                        ? 'border-indigo-500 text-indigo-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                <tab.icon className="w-5 h-5" />
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="p-6">
                    {/* Resources Tab */}
                    {activeTab === 'resources' && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">Study Materials</h3>
                                <button className="text-indigo-600 hover:text-indigo-700 font-medium text-sm flex items-center">
                                    <Upload className="w-4 h-4 mr-1" />
                                    Upload Resource
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {resources.map((resource) => (
                                    <div key={resource.id} className="p-4 border border-gray-200 rounded-lg hover:border-indigo-300 hover:shadow-sm transition-all bg-gray-50 group">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="p-2 bg-white rounded-lg shadow-sm">
                                                <FileText className="w-6 h-6 text-indigo-600" />
                                            </div>
                                            <button className="text-gray-400 hover:text-gray-600">
                                                <MoreVertical className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <h4 className="font-semibold text-gray-900 truncate" title={resource.title}>{resource.title}</h4>
                                        <p className="text-xs text-gray-500 mt-1">{resource.type} • {resource.size}</p>
                                        <div className="mt-4 flex items-center justify-between">
                                            <span className="text-xs text-gray-400">{resource.date}</span>
                                            <button className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors">
                                                <Download className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                <div className="p-4 border-2 border-dashed border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-all flex flex-col items-center justify-center text-gray-400 hover:text-indigo-600 cursor-pointer h-full min-h-[160px]">
                                    <Upload className="w-8 h-8 mb-2" />
                                    <span className="text-sm font-medium">Upload New File</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Assignments Tab */}
                    {activeTab === 'assignments' && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">Active Assignments</h3>
                            </div>
                            <div className="space-y-3">
                                {assignments.map((assignment) => (
                                    <div key={assignment.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-indigo-300 transition-colors bg-white">
                                        <div className="flex items-start space-x-4">
                                            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
                                                <FileText className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900">{assignment.title}</h4>
                                                <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                                                    <span className="flex items-center"><Calendar className="w-4 h-4 mr-1" /> Due: {assignment.dueDate}</span>
                                                    <span className="font-medium text-gray-700">Marks: {assignment.totalMarks}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-4 sm:mt-0 flex items-center space-x-6">
                                            <div className="text-center">
                                                <div className="text-xs text-gray-500 uppercase font-semibold">Submitted</div>
                                                <div className="text-lg font-bold text-gray-900">{assignment.submissions}<span className="text-gray-400 text-sm">/{assignment.total}</span></div>
                                            </div>
                                            <div className="w-px h-8 bg-gray-200 hidden sm:block"></div>
                                            <div className="flex space-x-2">
                                                <button className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Students Tab */}
                    {activeTab === 'students' && (
                        <div className="space-y-4">
                            <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                                <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                <p>Student list integration coming soon</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ClassroomManager;
