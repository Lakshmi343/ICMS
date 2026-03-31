import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, Award, BookOpen, Calendar, Filter } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const StudentInternalMarks = () => {
    const { user, token } = useAuth();
    const [marksData, setMarksData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSemester, setSelectedSemester] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');

    useEffect(() => {
        fetchMarksData();
    }, []);

    const fetchMarksData = async () => {
        try {
            setLoading(true);
            // Fetch marks from exam results (teacher-entered marks)
            const examMarksResponse = await ApiService.get(`/marks/student/${user._id}/exam-marks`, token);
            const examMarks = examMarksResponse.data || [];
            
            // Also fetch traditional marks if any exist
            const traditionalMarksResponse = await ApiService.get(`/marks/student/${user._id}`, token);
            const traditionalMarks = traditionalMarksResponse.data || [];
            
            // Combine both sources, with exam marks taking precedence
            const allMarks = [...examMarks, ...traditionalMarks];
            setMarksData(allMarks);
        } catch (error) {
            console.error('Failed to fetch marks data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getOverallStats = () => {
        const totalObtained = marksData.reduce((sum, mark) => sum + (mark.marksObtained || 0), 0);
        const totalMax = marksData.reduce((sum, mark) => sum + (mark.maxMarks || 0), 0);
        const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;

        return { totalObtained, totalMax, percentage };
    };

    const getSubjectWiseStats = () => {
        const subjectStats = {};
        
        marksData.forEach(mark => {
            const subject = mark.subject || 'Unknown';
            if (!subjectStats[subject]) {
                subjectStats[subject] = {
                    subject,
                    totalObtained: 0,
                    totalMax: 0,
                    assessments: []
                };
            }
            
            subjectStats[subject].totalObtained += mark.marksObtained || 0;
            subjectStats[subject].totalMax += mark.maxMarks || 0;
            subjectStats[subject].assessments.push(mark);
        });

        return Object.values(subjectStats).map(stat => ({
            ...stat,
            percentage: stat.totalMax > 0 ? Math.round((stat.totalObtained / stat.totalMax) * 100) : 0
        }));
    };

    const getFilteredMarks = () => {
        let filtered = [...marksData];
        
        if (selectedSemester) {
            filtered = filtered.filter(mark => mark.semester === selectedSemester);
        }
        
        if (selectedSubject) {
            filtered = filtered.filter(mark => mark.subject === selectedSubject);
        }
        
        return filtered;
    };

    const getUniqueSemesters = () => {
        return [...new Set(marksData.map(mark => mark.semester).filter(Boolean))];
    };

    const getUniqueSubjects = () => {
        return [...new Set(marksData.map(mark => mark.subject).filter(Boolean))];
    };

    const getGrade = (percentage) => {
        if (percentage >= 90) return { grade: 'A+', color: 'text-green-600', bg: 'bg-green-100' };
        if (percentage >= 80) return { grade: 'A', color: 'text-green-600', bg: 'bg-green-100' };
        if (percentage >= 70) return { grade: 'B+', color: 'text-blue-600', bg: 'bg-blue-100' };
        if (percentage >= 60) return { grade: 'B', color: 'text-blue-600', bg: 'bg-blue-100' };
        if (percentage >= 50) return { grade: 'C', color: 'text-yellow-600', bg: 'bg-yellow-100' };
        if (percentage >= 40) return { grade: 'D', color: 'text-orange-600', bg: 'bg-orange-100' };
        return { grade: 'F', color: 'text-red-600', bg: 'bg-red-100' };
    };

    const overallStats = getOverallStats();
    const subjectStats = getSubjectWiseStats();
    const filteredMarks = getFilteredMarks();

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Internal Marks</h1>
                    <p className="text-gray-500 text-sm mt-1">View your internal assessment marks and performance</p>
                </div>
            </div>

            {/* Overall Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <Target size={24} className="text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Total Marks</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {overallStats.totalObtained}/{overallStats.totalMax}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <TrendingUp size={24} className="text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Percentage</p>
                            <p className="text-2xl font-bold text-gray-800">{overallStats.percentage}%</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <BookOpen size={24} className="text-purple-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Subjects</p>
                            <p className="text-2xl font-bold text-gray-800">{subjectStats.length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-orange-100 rounded-lg">
                            <Award size={24} className="text-orange-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Grade</p>
                            <p className={`text-2xl font-bold ${getGrade(overallStats.percentage).color}`}>
                                {getGrade(overallStats.percentage).grade}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg p-4 border border-gray-200">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Filter size={16} className="text-gray-500" />
                        <span className="text-sm font-medium text-gray-700">Filters:</span>
                    </div>
                    <select
                        value={selectedSemester}
                        onChange={(e) => setSelectedSemester(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                        <option value="">All Semesters</option>
                        {getUniqueSemesters().map(semester => (
                            <option key={semester} value={semester}>{semester}</option>
                        ))}
                    </select>
                    <select
                        value={selectedSubject}
                        onChange={(e) => setSelectedSubject(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                        <option value="">All Subjects</option>
                        {getUniqueSubjects().map(subject => (
                            <option key={subject} value={subject}>{subject}</option>
                        ))}
                    </select>
                    {(selectedSemester || selectedSubject) && (
                        <button
                            onClick={() => {
                                setSelectedSemester('');
                                setSelectedSubject('');
                            }}
                            className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-300"
                        >
                            Clear Filters
                        </button>
                    )}
                </div>
            </div>

            {/* Subject-wise Performance */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-800">Subject-wise Performance</h3>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {subjectStats.map((subject, index) => {
                            const grade = getGrade(subject.percentage);
                            return (
                                <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                    <div className="flex items-center justify-between mb-3">
                                        <h4 className="font-semibold text-gray-800">{subject.subject}</h4>
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${grade.bg} ${grade.color}`}>
                                            {grade.grade}
                                        </span>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Marks:</span>
                                            <span className="font-medium">{subject.totalObtained}/{subject.totalMax}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Percentage:</span>
                                            <span className={`font-medium ${grade.color}`}>{subject.percentage}%</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Assessments:</span>
                                            <span className="font-medium">{subject.assessments.length}</span>
                                        </div>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                                        <div 
                                            className={`h-2 rounded-full ${
                                                subject.percentage >= 75 ? 'bg-green-500' : 
                                                subject.percentage >= 60 ? 'bg-blue-500' : 
                                                subject.percentage >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                                            }`}
                                            style={{ width: `${subject.percentage}%` }}
                                        ></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Detailed Marks Table */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-800">Detailed Marks</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Exam Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Semester</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Marks Obtained</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Max Marks</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Percentage</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredMarks.map((mark, index) => {
                                const percentage = mark.maxMarks > 0 ? Math.round((mark.marksObtained / mark.maxMarks) * 100) : 0;
                                const grade = getGrade(percentage);
                                return (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                            {mark.subject || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {mark.examType || 'Internal Assessment'}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {mark.semester || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {new Date(mark.createdAt || mark.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                            {mark.marksObtained}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {mark.maxMarks}
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className={`font-medium ${grade.color}`}>{percentage}%</span>
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${grade.bg} ${grade.color}`}>
                                                {grade.grade}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                mark.status === 'Present' ? 'bg-green-100 text-green-800' :
                                                mark.status === 'Absent' ? 'bg-red-100 text-red-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                                {mark.status || 'Present'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {mark.remarks || '-'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {filteredMarks.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            No marks found for the selected filters.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentInternalMarks;
