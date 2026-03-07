import React from 'react';
import { BarChart2, TrendingUp, AlertTriangle } from 'lucide-react';

const StudentPerformance = () => {
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Student Performance Analysis</h1>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center space-x-3 mb-2">
                        <TrendingUp className="w-5 h-5 text-green-500" />
                        <h3 className="text-gray-500 font-medium">Overall Pass %</h3>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">94.5%</p>
                    <p className="text-sm text-green-600 mt-1">+2.1% from last semester</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center space-x-3 mb-2">
                        <BarChart2 className="w-5 h-5 text-blue-500" />
                        <h3 className="text-gray-500 font-medium">Avg CGPA</h3>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">7.8</p>
                    <p className="text-sm text-gray-600 mt-1">Computer Science Dept</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center space-x-3 mb-2">
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                        <h3 className="text-gray-500 font-medium">At Risk Students</h3>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">12</p>
                    <p className="text-sm text-red-600 mt-1">Attendance &lt; 75% or CGPA &lt; 5.0</p>
                </div>
            </div>

            {/* Placeholder for Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80 flex flex-col items-center justify-center text-gray-400">
                    <BarChart2 className="w-12 h-12 mb-2" />
                    <p>Semester-wise Performance Chart</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80 flex flex-col items-center justify-center text-gray-400">
                    <TrendingUp className="w-12 h-12 mb-2" />
                    <p>Subject Reporting</p>
                </div>
            </div>
        </div>
    );
};

export default StudentPerformance;
