const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const attendanceController = require('../controllers/attendanceController');

// Get all students for a department (for teachers)
router.get('/department-students', authMiddleware, attendanceController.getDepartmentStudents);

// Get attendance for a specific student
router.get('/student/:id', authMiddleware, attendanceController.getStudentAttendance);

// Mark attendance for a student
router.post('/mark', authMiddleware, attendanceController.markAttendance);

// Get attendance statistics for teacher
router.get('/stats', authMiddleware, attendanceController.getAttendanceStats);

// Get attendance for a class (for teachers)
router.get('/class', authMiddleware, attendanceController.getClassAttendance);

// Get monthly attendance report
router.get('/monthly-report', authMiddleware, attendanceController.getMonthlyReport);

// Get attendance for a subject for the entire month
router.get('/subject-monthly', authMiddleware, attendanceController.getSubjectMonthlyAttendance);

// Get full day overview (table view)
router.get('/day-overview', authMiddleware, attendanceController.getDayOverview);

module.exports = router;
