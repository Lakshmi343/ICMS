const Syllabus = require('../models/Syllabus');
const CoursePlan = require('../models/CoursePlan');
const Timetable = require('../models/Timetable');
const StudentFeedback = require('../models/StudentFeedback');
const FeePayment = require('../models/FeePayment');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');
const Subject = require('../models/Subject');
const fs = require('fs');

// ===================== SYLLABUS CONTROLLERS =====================

/**
 * @desc    Upload syllabus for a subject
 * @route   POST /api/teacher/syllabus
 */
const uploadSyllabus = async (req, res) => {
    try {
        const { subject, department, course, year, semester, title, description } = req.body;

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please upload a syllabus file' });
        }

        const syllabus = await Syllabus.create({
            subject,
            department,
            course,
            year: parseInt(year),
            semester,
            title,
            description,
            fileUrl: `${req.protocol}://${req.get('host')}/uploads/syllabus/${req.file.filename}`,
            uploadedBy: req.user._id
        });

        res.status(201).json({ success: true, message: 'Syllabus uploaded successfully', data: syllabus });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    Get syllabus for class
 * @route   GET /api/teacher/syllabus
 */
const getSyllabus = async (req, res) => {
    try {
        const { department, course, year, semester } = req.query;
        const filter = {};
        if (department) filter.department = department;
        if (course) filter.course = course;
        if (year) filter.year = parseInt(year);
        if (semester) filter.semester = semester;

        const syllabusList = await Syllabus.find(filter)
            .populate('subject', 'name code')
            .populate('uploadedBy', 'name');

        res.json({ success: true, data: syllabusList });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// ===================== COURSE PLAN CONTROLLERS =====================

/**
 * @desc    Create/Update course plan
 * @route   POST /api/teacher/course-plan
 */
const manageCoursePlan = async (req, res) => {
    try {
        const { id, subject, department, course, year, semester, title, planData } = req.body;

        let coursePlan;
        if (id) {
            coursePlan = await CoursePlan.findByIdAndUpdate(id, {
                title, planData, updatedBy: req.user._id
            }, { new: true });
        } else {
            coursePlan = await CoursePlan.create({
                subject, department, course, year: parseInt(year), semester,
                title, planData, uploadedBy: req.user._id
            });
        }

        res.json({ success: true, message: 'Course plan saved successfully', data: coursePlan });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    Get course plans
 * @route   GET /api/teacher/course-plan
 */
const getCoursePlans = async (req, res) => {
    try {
        const { department, course, year, semester } = req.query;
        const filter = {};
        if (department) filter.department = department;
        if (course) filter.course = course;
        if (year) filter.year = parseInt(year);
        if (semester) filter.semester = semester;

        const plans = await CoursePlan.find(filter)
            .populate('subject', 'name code')
            .populate('uploadedBy', 'name');

        res.json({ success: true, data: plans });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// ===================== TIMETABLE CONTROLLERS =====================

const manageTimetable = async (req, res) => {
    try {
        const { department, course, year, semester, schedule, type = 'Regular' } = req.body;
        const semesterStr = semester.toString().includes('Semester') ? semester : `Semester ${semester}`;

        // Remove existing periods for this board
        await Timetable.deleteMany({
            department,
            course,
            year: parseInt(year),
            semester: semesterStr,
            type
        });

        // Create new period documents
        const timetableEntries = schedule.map(item => {
            const entry = {
                department,
                course,
                year: parseInt(year),
                semester: semesterStr,
                type,
                day: item.day,
                period: item.period,
                startTime: item.startTime,
                endTime: item.endTime,
                room: item.room,
                createdBy: req.user._id,
                isActive: true
            };

            if (item.subject && item.subject !== '') entry.subject = item.subject;
            if (item.teacher && item.teacher !== '') entry.teacher = item.teacher;

            return entry;
        });

        const savedTimetable = await Timetable.insertMany(timetableEntries);

        res.json({ success: true, message: 'Timetable updated successfully', data: savedTimetable });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    Get Timetable
 * @route   GET /api/teacher/timetable
 */
const getTimetable = async (req, res) => {
    try {
        const { department, course, year, semester, type = 'Regular' } = req.query;
        const semesterStr = semester.toString().includes('Semester') ? semester : `Semester ${semester}`;
        const filter = { department, course, year: parseInt(year), semester: semesterStr, type, isActive: true };

        const periods = await Timetable.find(filter)
            .populate('subject', 'name code')
            .populate('teacher', 'name');

        res.json({ success: true, data: { schedule: periods } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    Get Personal Timetable for Logged In Teacher
 * @route   GET /api/teacher/my-timetable
 */
const getMyTimetable = async (req, res) => {
    try {
        const teacherId = req.user._id;

        // Find all active periods where this teacher is assigned
        const mySchedule = await Timetable.find({
            isActive: true,
            teacher: teacherId
        })
            .populate('department', 'name')
            .populate('course', 'name code')
            .populate('subject', 'name code');

        // Refactor response to include classInfo for backward compatibility with frontend
        const formattedSchedule = mySchedule.map(doc => ({
            ...doc.toObject(),
            classInfo: {
                department: doc.department,
                course: doc.course,
                year: doc.year,
            }
        }));

        // Sort classes by day and period
        const dayOrder = { 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3, 'Thursday': 4, 'Friday': 5 };
        formattedSchedule.sort((a, b) => {
            if (dayOrder[a.day] !== dayOrder[b.day]) return dayOrder[a.day] - dayOrder[b.day];
            return a.period - b.period;
        });

        res.json({ success: true, data: formattedSchedule });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// ===================== STUDENT DUE LIST =====================

/**
 * @desc    Get students with pending fees (Due List)
 * @route   GET /api/teacher/student-due-list
 */
const getStudentDueList = async (req, res) => {
    try {
        const { department, course, year, semester } = req.query;

        // Find students in the requested class
        const students = await User.find({
            role: 'Student',
            department,
            course,
            year: parseInt(year),
            semester
        }).select('_id name email studentId');

        const studentIds = students.map(s => s._id);

        // Find pending/overdue payments for these students
        const dues = await FeePayment.find({
            student: { $in: studentIds },
            paymentStatus: { $in: ['unpaid', 'partial', 'overdue'] }
        }).populate('student', 'name email studentId');

        res.json({ success: true, data: dues });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// ===================== PROGRESS REPORTS =====================

/**
 * @desc    Generate a progress summary for a student
 * @route   GET /api/teacher/progress-report/:studentId
 */
const getProgressReport = async (req, res) => {
    try {
        const { studentId } = req.params;
        const student = await User.findById(studentId).select('name email studentId department course year semester');

        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

        // 1. Attendance Summary
        const attendanceRecords = await Attendance.find({ 'records.student': studentId });
        let totalClasses = attendanceRecords.length;
        let presentCount = attendanceRecords.filter(session =>
            session.records.find(r => r.student.toString() === studentId && r.status === 'Present')
        ).length;

        // 2. Assignment Summary
        const assignments = await Assignment.find({ 'submissions.student': studentId });
        const submissionStats = assignments.reduce((acc, curr) => {
            const sub = curr.submissions.find(s => s.student.toString() === studentId);
            if (sub.status === 'Graded') {
                acc.graded++;
                acc.totalMarks += sub.marksObtained || 0;
                acc.maxMarks += curr.maxMarks || 0;
            } else if (sub.status === 'Submitted') {
                acc.submitted++;
            }
            return acc;
        }, { graded: 0, submitted: 0, totalMarks: 0, maxMarks: 0 });

        const report = {
            studentInfo: student,
            attendance: {
                totalClasses,
                presentCount,
                percentage: totalClasses > 0 ? ((presentCount / totalClasses) * 100).toFixed(2) : 0
            },
            academics: {
                gradedAssignments: submissionStats.graded,
                averageScore: submissionStats.graded > 0 ? (submissionStats.totalMarks / submissionStats.graded).toFixed(2) : 0,
                overallPercentage: submissionStats.maxMarks > 0 ? ((submissionStats.totalMarks / submissionStats.maxMarks) * 100).toFixed(2) : 0
            }
        };

        res.json({ success: true, data: report });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// ===================== FEEDBACK CONTROLLERS =====================

/**
 * @desc    Get feedback received by teacher
 * @route   GET /api/teacher/feedback
 */
const getTeacherFeedback = async (req, res) => {
    try {
        const feedback = await StudentFeedback.find({ teacher: req.user._id })
            .populate('student', 'name email')
            .populate('subject', 'name code')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: feedback });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

module.exports = {
    uploadSyllabus,
    getSyllabus,
    manageCoursePlan,
    getCoursePlans,
    manageTimetable,
    getTimetable,
    getMyTimetable,
    getStudentDueList,
    getProgressReport,
    getTeacherFeedback
};
