import React, { useState, useEffect } from 'react';
import { Target, Users, TrendingUp, Award, Filter, Plus, Edit, Trash2, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const TeacherInternalMarks = () => {
    const { user, token } = useAuth();
    const [marks, setMarks] = useState([]);
    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingMark, setEditingMark] = useState(null);
    const [filters, setFilters] = useState({
        subject: '',
        examType: '',
        semester: '',
        student: ''
    });
    const [formData, setFormData] = useState({
        student: '',
        subject: '',
        examType: '',
        semester: '',
        marksObtained: '',
        maxMarks: '',
        date: new Date().toISOString().split('T')[0]
    });

    const [activeDepartmentId, setActiveDepartmentId] = useState('');

    useEffect(() => {
        loadData();
        fetchSubjects();
    }, [user]);

    const loadData = async () => {
        try {
            setLoading(true);
            const deptId = user?.department?._id || user?.department;
            const courseId = user?.course?._id || user?.course;
            let currentDept = deptId;
            let currentCourse = courseId;

            let query = `department=${currentDept}`;
            if (currentCourse) query += `&course=${currentCourse}`;

            let studentsRes = await ApiService.get(`/attendance/department-students?${query}`, token);
            let studentsList = studentsRes.data || [];

            // If no students found, check if teacher has subjects assigned in another department
            if (studentsList.length === 0 && user?.subjects?.length > 0) {
                const firstSub = user.subjects[0];
                const targetDept = firstSub?.department?._id || firstSub?.department || deptId;
                const targetCourse = firstSub?.course?._id || firstSub?.course || courseId;

                if (targetDept !== deptId || targetCourse !== courseId) {
                    currentDept = targetDept;
                    currentCourse = targetCourse;
                    let subQuery = `department=${currentDept}`;
                    if (currentCourse) subQuery += `&course=${currentCourse}`;
                    studentsRes = await ApiService.get(`/attendance/department-students?${subQuery}`, token);
                    studentsList = studentsRes.data || [];
                }
            }

            setStudents(studentsList);
            setActiveDepartmentId(currentDept);

            // Fetch marks based on the resolved department and course
            let marksQuery = `department=${currentDept}`;
            if (currentCourse) marksQuery += `&course=${currentCourse}`;
            const marksRes = await ApiService.get(`/marks/teacher/department?${marksQuery}`, token).catch(() => null);
            setMarks(marksRes?.data || []);

        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSubjects = async () => {
        try {
            const response = await ApiService.get('/academic/subjects', token);
            setSubjects(response.data || []);
        } catch (error) {
            console.error('Failed to fetch subjects:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const markData = {
                ...formData,
                marksObtained: parseInt(formData.marksObtained),
                maxMarks: parseInt(formData.maxMarks),
                department: activeDepartmentId || user?.department?._id
            };

            if (editingMark) {
                await ApiService.put(`/marks/${editingMark._id}`, markData, token);
            } else {
                await ApiService.post('/marks', markData, token);
            }

            setShowAddModal(false);
            setEditingMark(null);
            setFormData({
                student: '',
                subject: '',
                examType: '',
                semester: '',
                marksObtained: '',
                maxMarks: '',
                date: new Date().toISOString().split('T')[0]
            });
            loadData();
        } catch (error) {
            console.error('Failed to save marks:', error);
        }
    };

    const handleEdit = (mark) => {
        setEditingMark(mark);
        setFormData({
            student: mark.student?._id,
            subject: mark.subject,
            examType: mark.examType,
            semester: mark.semester,
            marksObtained: mark.marksObtained.toString(),
            maxMarks: mark.maxMarks.toString(),
            date: mark.date?.split('T')[0] || new Date().toISOString().split('T')[0]
        });
        setShowAddModal(true);
    };

    const handleDelete = async (markId) => {
        if (!window.confirm('Are you sure you want to delete this mark entry?')) return;

        try {
            await ApiService.delete(`/marks/${markId}`, token);
            loadData();
        } catch (error) {
            console.error('Failed to delete marks:', error);
        }
    };

    const getFilteredMarks = () => {
        return marks.filter(mark => {
            const studentName = mark.student?.name?.toLowerCase() || '';
            const matchesStudent = !filters.student || studentName.includes(filters.student.toLowerCase());
            const matchesSubject = !filters.subject || mark.subject === filters.subject;
            const matchesExamType = !filters.examType || mark.examType === filters.examType;
            const matchesSemester = !filters.semester || mark.semester === filters.semester;

            return matchesStudent && matchesSubject && matchesExamType && matchesSemester;
        });
    };

    const getOverallStats = () => {
        const filtered = getFilteredMarks();
        const totalStudents = new Set(filtered.map(m => m.student?._id)).size;
        const averageMarks = filtered.length > 0
            ? Math.round(filtered.reduce((sum, m) => sum + (m.marksObtained / m.maxMarks * 100), 0) / filtered.length)
            : 0;
        const excellentCount = filtered.filter(m => (m.marksObtained / m.maxMarks * 100) >= 75).length;

        return { totalStudents, averageMarks, excellentCount };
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

    const filteredMarks = getFilteredMarks();
    const stats = getOverallStats();

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Internal Marks Management</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage student internal assessment marks</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    <Plus size={16} />
                    Add Marks
                </button>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <Users size={24} className="text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Total Students</p>
                            <p className="text-2xl font-bold text-gray-800">{stats.totalStudents}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <Target size={24} className="text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Average Performance</p>
                            <p className="text-2xl font-bold text-gray-800">{stats.averageMarks}%</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <Award size={24} className="text-purple-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Excellent Performers</p>
                            <p className="text-2xl font-bold text-gray-800">{stats.excellentCount}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-orange-100 rounded-lg">
                            <TrendingUp size={24} className="text-orange-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Total Entries</p>
                            <p className="text-2xl font-bold text-gray-800">{filteredMarks.length}</p>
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
                    <input
                        type="text"
                        placeholder="Search student..."
                        value={filters.student}
                        onChange={(e) => setFilters({ ...filters, student: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                    <select
                        value={filters.subject}
                        onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                        <option value="">All Subjects</option>
                        {subjects.map(subject => (
                            <option key={subject._id} value={subject.name}>{subject.name}</option>
                        ))}
                    </select>
                    <select
                        value={filters.examType}
                        onChange={(e) => setFilters({ ...filters, examType: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                        <option value="">All Exam Types</option>
                        <option value="Internal Assessment">Internal Assessment</option>
                        <option value="Mid Term">Mid Term</option>
                        <option value="Final Exam">Final Exam</option>
                        <option value="Practical">Practical</option>
                    </select>
                    <select
                        value={filters.semester}
                        onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                        <option value="">All Semesters</option>
                        <option value="Semester 1">Semester 1</option>
                        <option value="Semester 2">Semester 2</option>
                        <option value="Semester 3">Semester 3</option>
                        <option value="Semester 4">Semester 4</option>
                        <option value="Semester 5">Semester 5</option>
                        <option value="Semester 6">Semester 6</option>
                    </select>
                    {(filters.student || filters.subject || filters.examType || filters.semester) && (
                        <button
                            onClick={() => setFilters({ student: '', subject: '', examType: '', semester: '' })}
                            className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-300"
                        >
                            Clear Filters
                        </button>
                    )}
                </div>
            </div>

            {/* Marks Table */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-800">Student Marks</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Exam Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Semester</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Marks</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Percentage</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredMarks.map((mark, index) => {
                                const percentage = mark.maxMarks > 0 ? Math.round((mark.marksObtained / mark.maxMarks) * 100) : 0;
                                const grade = getGrade(percentage);
                                return (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                    <span className="text-blue-600 font-semibold text-xs">
                                                        {mark.student?.name?.charAt(0)?.toUpperCase()}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">{mark.student?.name}</p>
                                                    <p className="text-sm text-gray-500">{mark.student?.rollNumber}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{mark.subject}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{mark.examType}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{mark.semester}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {new Date(mark.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                            {mark.marksObtained}/{mark.maxMarks}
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
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleEdit(mark)}
                                                    className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                                                    title="Edit"
                                                >
                                                    <Edit size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(mark._id)}
                                                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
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

            {/* Add/Edit Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-800">
                                {editingMark ? 'Edit Marks' : 'Add New Marks'}
                            </h3>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Student</label>
                                    <select
                                        value={formData.student}
                                        onChange={(e) => setFormData({ ...formData, student: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        required
                                    >
                                        <option value="">Select Student</option>
                                        {students.map(student => (
                                            <option key={student._id} value={student._id}>
                                                {student.name} ({student.rollNumber})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                                    <select
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        required
                                    >
                                        <option value="">Select Subject</option>
                                        {user?.subjects && user.subjects.length > 0 ? (
                                            user.subjects.map((sub, idx) => {
                                                // Handle both populated objects and plain IDs that can map to the subjects list
                                                const subjectName = typeof sub === 'object' && sub.name ? sub.name :
                                                    (subjects.find(s => s._id === (sub._id || sub))?.name || `Subject ${idx + 1}`);
                                                return <option key={sub._id || sub} value={subjectName}>{subjectName}</option>;
                                            })
                                        ) : (
                                            subjects.map(subject => (
                                                <option key={subject._id} value={subject.name}>{subject.name}</option>
                                            ))
                                        )}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Exam Type</label>
                                    <select
                                        value={formData.examType}
                                        onChange={(e) => setFormData({ ...formData, examType: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        required
                                    >
                                        <option value="">Select Type</option>
                                        <option value="Internal Assessment">Internal Assessment</option>
                                        <option value="Mid Term">Mid Term</option>
                                        <option value="Final Exam">Final Exam</option>
                                        <option value="Practical">Practical</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Semester</label>
                                    <select
                                        value={formData.semester}
                                        onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        required
                                    >
                                        <option value="">Select Semester</option>
                                        <option value="Semester 1">Semester 1</option>
                                        <option value="Semester 2">Semester 2</option>
                                        <option value="Semester 3">Semester 3</option>
                                        <option value="Semester 4">Semester 4</option>
                                        <option value="Semester 5">Semester 5</option>
                                        <option value="Semester 6">Semester 6</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Marks Obtained</label>
                                    <input
                                        type="number"
                                        value={formData.marksObtained}
                                        onChange={(e) => setFormData({ ...formData, marksObtained: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        min="0"
                                        max={formData.maxMarks}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Maximum Marks</label>
                                    <input
                                        type="number"
                                        value={formData.maxMarks}
                                        onChange={(e) => setFormData({ ...formData, maxMarks: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        min="1"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                                    <input
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex gap-2 mt-4">
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    {editingMark ? 'Update' : 'Save'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowAddModal(false);
                                        setEditingMark(null);
                                        setFormData({
                                            student: '',
                                            subject: '',
                                            examType: '',
                                            semester: '',
                                            marksObtained: '',
                                            maxMarks: '',
                                            date: new Date().toISOString().split('T')[0]
                                        });
                                    }}
                                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherInternalMarks;
