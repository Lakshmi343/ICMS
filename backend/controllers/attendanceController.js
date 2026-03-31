const Attendance = require('../models/Attendance');
const User = require('../models/User');

// Get all students for a department with class filters (for teachers)
const getDepartmentStudents = async (req, res) => {
    try {
        const { year, semester, course: queryCourse } = req.query;
        let department = req.user.department?._id || req.user.department;
        
        // Allowed courses set (profile + subjects)
        const allowedCourses = [];
        if (req.user.course) {
            const profileCid = req.user.course?._id || req.user.course;
            if (profileCid) allowedCourses.push(profileCid.toString());
        }
        if (req.user.subjects && req.user.subjects.length > 0) {
            req.user.subjects.forEach(sub => {
                // Ensure we only collect course IDs, never the full subject object
                const cid = sub.course?._id || sub.course;
                if (cid && !allowedCourses.includes(cid.toString())) {
                    allowedCourses.push(cid.toString());
                }
            });
        }

        // If user is Teacher/HOD, strictly enforce allowed courses
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            if (allowedCourses.length === 0) {
                return res.json({ success: true, data: [], message: 'No courses assigned to your profile.' });
            }

            if (queryCourse) {
                if (!allowedCourses.includes(queryCourse.toString())) {
                    return res.json({ success: true, data: [], message: 'Access denied: You are not assigned to this course.' });
                }
                course = queryCourse;
            } else {
                course = { $in: allowedCourses };
            }
        } else {
            // Admin can query any course
            course = queryCourse || null;
            department = req.query.department || department;
        }

        if (!department) {
            return res.status(400).json({ success: false, message: 'Department is required' });
        }

        const filter = { role: 'Student', department };

        if (course) filter.course = course;
        if (year) filter.year = parseInt(year);
        if (semester) {
            const semNum = semester.replace(/[^0-9]/g, '');
            if (semNum) {
                filter.semester = { $regex: new RegExp(`^(${semNum}|Semester ${semNum}|${semNum} Semester)$`, 'i') };
            } else {
                filter.semester = semester;
            }
        }

        const students = await User.find(filter)
            .select('name email rollNumber _id department course degree year semester')
            .populate('department', 'name')
            .populate('course', 'name')
            .populate('degree', 'name')
            .sort({ name: 1 });

        res.json({
            success: true,
            data: students
        });
    } catch (error) {
        console.error('Error fetching department students:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get attendance for a specific student with periods and stats
const getStudentAttendance = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || id === 'undefined') {
            return res.json({
                success: true,
                data: [],
                stats: { total: 0, present: 0, absent: 0, percentage: 0 }
            });
        }
        const { year, month, subject, course, department } = req.query;

        let query = { 'records.student': id };
        if (subject) query.subject = subject;
        if (course) query.course = course;
        if (department) query.department = department;

        const now = new Date();
        const y = year ? parseInt(year) : now.getFullYear();
        const m = month ? parseInt(month) - 1 : now.getMonth();

        // Basic Filter
        if (month) {
            const startDate = new Date(y, m, 1);
            const endDate = new Date(y, m + 1, 0, 23, 59, 59);
            query.date = { $gte: startDate, $lte: endDate };
        } else {
            const startDate = new Date(y, 0, 1);
            const endDate = new Date(y, 11, 31, 23, 59, 59);
            query.date = { $gte: startDate, $lte: endDate };
        }

        const attendance = await Attendance.find(query)
            .populate('subject', 'name')
            .populate('course', 'name')
            .sort({ date: -1, period: 1 });

        // History: [ { date, period, status, subject } ]
        const history = attendance.map(rec => {
            const studentRecord = rec.records.find(r => r.student.toString() === id);
            return {
                date: rec.date,
                period: rec.period,
                status: studentRecord ? studentRecord.status : 'Absent',
                subject: rec.subject?.name || 'Unknown',
                course: rec.course?.name || 'Unknown'
            };
        });

        // Overall stats for the student in this context
        // Fetch all attendance for this student to get overall percentage
        const allAttendance = await Attendance.find({ 'records.student': id });
        const presentCount = allAttendance.filter(a => a.records.find(r => r.student.toString() === id && (r.status === 'Present' || r.status === 'Late'))).length;
        const totalCount = allAttendance.length;

        // Stats for current month
        const monthlyPresent = history.filter(h => h.status === 'Present' || h.status === 'Late').length;
        const monthlyTotal = history.length;

        res.json({
            success: true,
            data: history,
            stats: {
                monthly: {
                    present: monthlyPresent,
                    total: monthlyTotal,
                    percentage: monthlyTotal > 0 ? Math.round((monthlyPresent / monthlyTotal) * 100) : 0
                },
                overall: {
                    present: presentCount,
                    total: totalCount,
                    percentage: totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0
                }
            }
        });
    } catch (error) {
        console.error('Error fetching student attendance:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Mark attendance for a student (atomic)
const markAttendance = async (req, res) => {
    try {
        const { student, date, status, course, department, subject, year, semester, period } = req.body;
        const teacherId = req.user._id;

        if (!student || !date || !status || !subject || !period) {
            return res.status(400).json({
                success: false,
                message: 'All fields (student, date, status, subject, period) are required'
            });
        }

        // Normalize date to UTC midnight (00:00:00.000Z) to ensure consistent session keying
        const markingDate = new Date(date);
        markingDate.setUTCHours(0, 0, 0, 0);

        const query = { date: markingDate, subject, period };

        // 1. Ensure the attendance document exists for this session
        await Attendance.findOneAndUpdate(
            query,
            {
                $setOnInsert: {
                    course,
                    department,
                    year: year || 1,
                    semester: semester || 'Semester 1',
                    markedBy: teacherId,
                    records: []
                }
            },
            { upsert: true, new: true }
        );

        // 2. Atomic update to the student record
        // First, remove student if they already exist in the records array
        await Attendance.updateOne(
            query,
            { $pull: { records: { student } } }
        );

        // Then, push the new status into records
        await Attendance.updateOne(
            query,
            {
                $push: { records: { student, status, remarks: '' } },
                $set: { markedBy: teacherId }
            }
        );

        res.json({
            success: true,
            message: 'Attendance saved successfully'
        });
    } catch (error) {
        console.error('Error marking attendance:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get attendance statistics for teacher
const getAttendanceStats = async (req, res) => {
    try {
        let { department, course, startDate, endDate } = req.query;
        const teacherId = req.user._id;

        // If user is Teacher/HOD, override with their assigned department/course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            department = req.user.department?._id || req.user.department;
            course = req.user.course?._id || req.user.course;
        }

        let query = { markedBy: teacherId };

        if (department) {
            query.department = department;
        }

        if (course) {
            query.course = course;
        }

        if (startDate && endDate) {
            query.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const attendance = await Attendance.find(query)
            .populate('records.student', 'name rollNumber')
            .populate('course', 'name');

        // Flatten all records for statistics
        const allRecords = attendance.reduce((acc, record) => {
            return acc.concat(record.records.map(r => ({
                ...r.toObject(),
                date: record.date,
                subject: record.subject,
                course: record.course
            })));
        }, []);

        const totalRecords = allRecords.length;
        const presentRecords = allRecords.filter(a => a.status === 'Present').length;
        const absentRecords = allRecords.filter(a => a.status === 'Absent').length;
        const percentage = totalRecords > 0 ? Math.round((presentRecords / totalRecords) * 100) : 0;

        res.json({
            success: true,
            data: {
                totalRecords,
                presentRecords,
                absentRecords,
                percentage,
                attendance: allRecords
            }
        });
    } catch (error) {
        console.error('Error fetching attendance stats:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get attendance for a class (for teachers)
const getClassAttendance = async (req, res) => {
    try {
        let { course, date } = req.query;
        const teacherId = req.user._id;

        // If user is Teacher/HOD, override with their assigned course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            course = req.user.course?._id || req.user.course;
        }

        if (!course) {
            return res.status(400).json({
                success: false,
                message: 'Course ID is required'
            });
        }

        let query = {
            course,
            markedBy: teacherId
        };

        if (date) {
            query.date = new Date(date);
        }

        const attendance = await Attendance.find(query)
            .populate('records.student', 'name email rollNumber')
            .populate('course', 'name')
            .sort({ date: -1 });

        res.json({
            success: true,
            data: attendance
        });
    } catch (error) {
        console.error('Error fetching class attendance:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get monthly attendance report
const getMonthlyReport = async (req, res) => {
    try {
        let { department, course, year, month } = req.query;
        const teacherId = req.user._id;

        // If user is Teacher/HOD, override with their assigned department/course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            department = req.user.department?._id || req.user.department;
            course = req.user.course?._id || req.user.course;
        }

        let query = { markedBy: teacherId };

        if (department) {
            query.department = department;
        }

        if (course) {
            query.course = course;
        }

        // Filter by year and month
        if (year && month) {
            const monthNum = parseInt(month);
            const startDate = new Date(year, monthNum - 1, 1);
            const endDate = new Date(year, monthNum, 0);
            query.date = {
                $gte: startDate,
                $lt: endDate
            };
        }

        const attendance = await Attendance.find(query)
            .populate('records.student', 'name rollNumber')
            .populate('course', 'name')
            .sort({ date: -1 });

        // Group by student and calculate statistics
        const studentStats = {};
        attendance.forEach(record => {
            record.records.forEach(studentRecord => {
                const studentId = studentRecord.student._id.toString();
                if (!studentStats[studentId]) {
                    studentStats[studentId] = {
                        student: studentRecord.student,
                        totalDays: 0,
                        presentDays: 0,
                        absentDays: 0,
                        percentage: 0
                    };
                }

                studentStats[studentId].totalDays++;
                if (studentRecord.status === 'Present') {
                    studentStats[studentId].presentDays++;
                } else if (studentRecord.status === 'Absent') {
                    studentStats[studentId].absentDays++;
                }
            });
        });

        // Calculate percentages
        Object.values(studentStats).forEach(stat => {
            stat.percentage = stat.totalDays > 0 ? Math.round((stat.presentDays / stat.totalDays) * 100) : 0;
        });

        res.json({
            success: true,
            data: Object.values(studentStats)
        });
    } catch (error) {
        console.error('Error generating monthly report:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get all attendance records for a subject in a month
const getSubjectMonthlyAttendance = async (req, res) => {
    try {
        const { subject, year, month, period } = req.query;
        if (!subject || !year || !month) {
            return res.status(400).json({ success: false, message: 'Subject, year, and month are required' });
        }

        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59);

        const query = {
            subject,
            date: { $gte: startDate, $lte: endDate }
        };
        if (period) query.period = parseInt(period);

        const attendance = await Attendance.find(query)
            .populate('records.student', 'name email rollNumber')
            .sort({ date: 1, period: 1 });

        res.json({
            success: true,
            data: attendance
        });
    } catch (error) {
        console.error('Error fetching subject monthly attendance:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get full day's attendance (all 6 periods) for table view
const getDayOverview = async (req, res) => {
    try {
        let { subject, date, department, course, year, semester } = req.query;

        // If user is Teacher/HOD, override with their assigned department/course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            department = req.user.department?._id || req.user.department;
            course = req.user.course?._id || req.user.course;
        }

        if (!subject || !date) {
            return res.status(400).json({ success: false, message: 'Subject and date are required' });
        }

        const query = {
            subject,
            date: new Date(date)
        };
        if (department) query.department = department;
        if (course) query.course = course;
        if (year) query.year = parseInt(year);
        if (semester) query.semester = semester;

        const attendance = await Attendance.find(query)
            .populate('records.student', 'name rollNumber _id')
            .sort({ period: 1 });

        // Transform into { studentId: { periodNum: status } }
        const overview = {};
        attendance.forEach(record => {
            record.records.forEach(r => {
                const sid = r.student._id.toString();
                if (!overview[sid]) overview[sid] = {};
                overview[sid][record.period] = r.status;
            });
        });

        res.json({
            success: true,
            data: overview,
            raw: attendance // Useful for metadata if needed
        });
    } catch (error) {
        console.error('Error fetching day overview:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

module.exports = {
    getDepartmentStudents,
    getStudentAttendance,
    markAttendance,
    getAttendanceStats,
    getClassAttendance,
    getMonthlyReport,
    getSubjectMonthlyAttendance,
    getDayOverview
};
