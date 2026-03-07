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

/**
 * @desc    Manage Timetable
 * @route   POST /api/teacher/timetable
 */
const manageTimetable = async (req, res) => {
    try {
        const { department, course, year, semester, schedule, type = 'Regular' } = req.body;

        // Sanitize schedule: remove empty strings for ObjectId fields to prevent CastErrors
        const sanitizedSchedule = schedule.map(item => {
            const sanitized = {
                day: item.day,
                period: item.period,
                startTime: item.startTime,
                endTime: item.endTime,
                room: item.room
            };

            if (item.subject && item.subject !== '') sanitized.subject = item.subject;
            if (item.teacher && item.teacher !== '') sanitized.teacher = item.teacher;

            return sanitized;
        });

        const timetable = await Timetable.findOneAndUpdate(
            {
                department,
                course,
                year: parseInt(year),
                semester,
                type
            },
            {
                schedule: sanitizedSchedule,
                createdBy: req.user._id,
                isActive: true
            },
            { upsert: true, new: true, runValidators: true }
        );

        res.json({ success: true, message: 'Timetable updated successfully', data: timetable });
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
        const filter = { department, course, year: parseInt(year), semester, type, isActive: true };

        const timetable = await Timetable.findOne(filter)
            .populate('schedule.subject', 'name code')
            .populate('schedule.teacher', 'name');

        res.json({ success: true, data: timetable });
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
    getStudentDueList,
    getProgressReport,
    getTeacherFeedback
};
