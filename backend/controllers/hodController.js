const FacultyTask = require('../models/FacultyTask');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');

/**
 * @desc    HOD Assigns task to teacher
 * @route   POST /api/hod/tasks
 */
const assignTask = async (req, res) => {
    try {
        const { title, description, assignedTo, dueDate } = req.body;
        const assignedBy = req.user._id;
        const department = req.user.department?._id || req.user.department;

        const missing = [];
        if (!title) missing.push('Title');
        if (!dueDate) missing.push('Due Date');
        if (!assignedTo || (Array.isArray(assignedTo) && assignedTo.length === 0)) missing.push('Assigned User(s)');

        if (missing.length > 0) {
            console.error('Validation failed for HOD Task assignment:', { 
                missing, 
                body: req.body, 
                contentType: req.headers['content-type'] 
            });
            return res.status(400).json({ 
                success: false, 
                message: `${missing.join(', ')} ${missing.length > 1 ? 'are' : 'is'} required`,
                debug: {
                    receivedFields: Object.keys(req.body),
                    contentType: req.headers['content-type'],
                    body: req.body,
                    isMultipart: !!req.is('multipart/form-data')
                }
            });
        }

        // Handle both single ID and array of IDs
        let assigneeIds = Array.isArray(assignedTo) ? assignedTo : [assignedTo];
        assigneeIds = assigneeIds.filter(id => id && id !== 'undefined');

        if (assigneeIds.length === 0) {
            return res.status(400).json({ success: false, message: 'At least one valid assignee is required' });
        }

        // Verify all assignees exist and are in the same department
        const validUsers = await User.find({
            _id: { $in: assigneeIds },
            role: { $in: ['Teacher', 'Student'] },
            department
        });

        if (validUsers.length !== assigneeIds.length) {
            return res.status(404).json({ success: false, message: 'One or more users not found or not in your department' });
        }

        // Handle HOD attachment if any
        let attachment = { fileUrl: '', fileName: '' };
        if (req.file) {
            const host = req.protocol + '://' + req.get('host');
            attachment = {
                fileUrl: `${host}/uploads/submissions/${req.file.filename}`,
                fileName: req.file.originalname
            };
        }

        // Create tasks for each assignee
        const tasks = await Promise.all(assigneeIds.map(userId => 
            FacultyTask.create({
                title,
                description,
                assignedBy,
                assignedTo: userId,
                department,
                dueDate,
                attachment
            })
        ));

        res.status(201).json({ 
            success: true, 
            message: `Task assigned successfully to ${tasks.length} user(s)`, 
            data: tasks 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    HOD gets all tasks assigned by them
 * @route   GET /api/hod/tasks
 */
const getAssignedTasks = async (req, res) => {
    try {
        const tasks = await FacultyTask.find({ assignedBy: req.user._id })
            .populate('assignedTo', 'name email role')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    Teacher gets tasks assigned to them
 * @route   GET /api/teacher/tasks
 */
const getTeacherTasks = async (req, res) => {
    try {
        const tasks = await FacultyTask.find({ assignedTo: req.user._id })
            .populate('assignedBy', 'name email role')
            .sort({ dueDate: 1 });

        res.json({ success: true, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    Teacher submits a task
 * @route   PUT /api/teacher/tasks/:id/submit
 */
const submitTask = async (req, res) => {
    try {
        const { content } = req.body;
        const task = await FacultyTask.findOne({ _id: req.params.id, assignedTo: req.user._id });

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found or not assigned to you' });
        }

        let fileUrl = task.submission?.fileUrl || '';
        let fileName = task.submission?.fileName || '';

        if (req.file) {
            const host = req.protocol + '://' + req.get('host');
            fileUrl = `${host}/uploads/submissions/${req.file.filename}`;
            fileName = req.file.originalname;
        }

        task.submission = {
            content: content || task.submission?.content || '',
            fileUrl,
            fileName,
            submittedAt: new Date()
        };
        task.status = 'Submitted';

        await task.save();

        res.json({ success: true, message: 'Task submitted successfully', data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    HOD updates task status (Complete/Reject)
 * @route   PATCH /api/hod/tasks/:id/status
 */
const updateTaskStatus = async (req, res) => {
    try {
        const { status, feedback } = req.body;
        const task = await FacultyTask.findOne({ _id: req.params.id, assignedBy: req.user._id });

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        if (status) task.status = status;
        if (feedback) task.feedback = feedback;

        await task.save();
        res.json({ success: true, message: `Task marked as ${status}`, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

const getDepartmentUsers = async (req, res) => {
    try {
        const department = req.user.department?._id || req.user.department;
        const users = await User.find({ 
            department, 
            role: { $in: ['Teacher', 'Student'] } 
        }).select('name email role studentId');
        
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

const getStudentAcademicProgress = async (req, res) => {
    try {
        const { courseId, year, semester } = req.query;
        const hodDepartment = req.user.department?._id || req.user.department;

        if (!hodDepartment) {
            return res.status(400).json({ success: false, message: 'HOD department not found' });
        }

        const query = { 
            role: 'Student', 
            department: hodDepartment 
        };
        if (courseId) query.course = courseId;
        if (year) query.year = parseInt(year);
        if (semester) {
            const semStr = semester.toString().replace('Semester ', '').trim();
            query.semester = { $regex: new RegExp(semStr, 'i') };
        }

        const students = await User.find(query)
            .populate('course', 'name code')
            .select('name email studentId course year semester phone')
            .lean();

        if (!students || students.length === 0) {
            return res.json({ success: true, data: [] });
        }

        const studentIds = students.map(s => s._id);

        const attendanceQuery = { department: hodDepartment };
        if (courseId) attendanceQuery.course = courseId;
        if (year) attendanceQuery.year = parseInt(year);
        
        const allAttendance = await Attendance.find(attendanceQuery).lean();

        const allMarks = await Mark.find({ student: { $in: studentIds } }).lean();

        const progressData = students.map(student => {
            const studentAttendance = allAttendance.filter(a => 
                a.records && a.records.some(r => r.student && r.student.toString() === student._id.toString())
            );

            const presentCount = studentAttendance.filter(a => 
                a.records.find(r => r.student && r.student.toString() === student._id.toString() && r.status === 'Present')
            ).length;

            const totalSessions = studentAttendance.length;
            const attendancePercentage = totalSessions > 0 ? (presentCount / totalSessions) * 100 : 0;

            const studentMarks = allMarks.filter(m => m.student && m.student.toString() === student._id.toString());
            const totalObtained = studentMarks.reduce((sum, m) => sum + (m.marksObtained || 0), 0);
            const totalMax = studentMarks.reduce((sum, m) => sum + (m.maxMarks || 0), 0);
            const marksPercentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;

            return {
                ...student,
                attendance: {
                    total: totalSessions,
                    present: presentCount,
                    percentage: parseFloat(attendancePercentage.toFixed(2))
                },
                marks: {
                    obtained: totalObtained,
                    max: totalMax,
                    percentage: parseFloat(marksPercentage.toFixed(2)),
                    subjectCount: studentMarks.length
                }
            };
        });

        res.json({ success: true, data: progressData });
    } catch (error) {
        console.error('Academic Monitoring Error:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    HOD Dashboard Statistics
 * @route   GET /api/hod/dashboard-stats
 */
const getHODDashboardStats = async (req, res) => {
    try {
        const dept = req.user.department?._id || req.user.department;
        if (!dept) return res.status(400).json({ success: false, message: 'HOD department not found' });

        const [faculty, students, tasks, allAttendance, allMarks] = await Promise.all([
            User.find({ department: dept, role: 'Teacher' }).select('_id').lean(),
            User.find({ department: dept, role: 'Student' }).select('_id').lean(),
            FacultyTask.find({ assignedBy: req.user._id }).select('status').lean(),
            Attendance.find({ department: dept }).lean(),
            Mark.find({ department: dept }).lean()
        ]);

        const studentIds = students.map(s => s._id.toString());

        // Attendance stats
        let totalPresent = 0, totalSessions = 0;
        let atRiskCount = 0;

        const studentAttendanceMap = {};
        allAttendance.forEach(session => {
            if (!session.records) return;
            session.records.forEach(record => {
                const sid = record.student?.toString();
                if (!sid || !studentIds.includes(sid)) return;
                if (!studentAttendanceMap[sid]) studentAttendanceMap[sid] = { present: 0, total: 0 };
                studentAttendanceMap[sid].total++;
                if (record.status === 'Present') studentAttendanceMap[sid].present++;
            });
        });

        Object.values(studentAttendanceMap).forEach(s => {
            totalPresent += s.present;
            totalSessions += s.total;
            const pct = s.total > 0 ? (s.present / s.total) * 100 : 100;
            if (pct < 75) atRiskCount++;
        });

        const avgAttendance = totalSessions > 0 ? ((totalPresent / totalSessions) * 100).toFixed(1) : 0;

        // Marks stats
        let totalObtained = 0, totalMax = 0;
        allMarks.forEach(m => {
            totalObtained += m.marksObtained || 0;
            totalMax += m.maxMarks || 0;
        });
        const avgMarks = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : 0;

        // Task stats
        const taskStats = {
            total: tasks.length,
            pending: tasks.filter(t => t.status === 'Pending').length,
            submitted: tasks.filter(t => t.status === 'Submitted').length,
            completed: tasks.filter(t => t.status === 'Completed').length,
        };

        res.json({
            success: true,
            data: {
                facultyCount: faculty.length,
                studentCount: students.length,
                avgAttendance: parseFloat(avgAttendance),
                avgMarks: parseFloat(avgMarks),
                atRiskCount,
                taskStats
            }
        });
    } catch (error) {
        console.error('HOD Dashboard Stats Error:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

module.exports = {
    assignTask,
    getAssignedTasks,
    getTeacherTasks,
    submitTask,
    updateTaskStatus,
    getDepartmentUsers,
    getStudentAcademicProgress,
    getHODDashboardStats
};
