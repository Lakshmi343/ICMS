const express = require('express');
const { authMiddleware, authorizeRoles } = require('../middleware/auth');
const { assignmentUpload } = require('../middleware/upload');
const {
    createAssignment,
    getTeacherAssignments,
    getAssignmentById,
    updateAssignment,
    deleteAssignment,
    gradeSubmission,
    getStudentAssignments,
    getStudentAssignmentDetail,
    studentSubmitAssignment,
    markAttendance,
    getAttendanceRecords,
    getClassStudents,
    getStudentAttendanceSummary,
    getStudentAttendance,
    enterInternalMarks,
    sendNotification,
    getTeacherNotifications,
    deleteNotification,
    getStudentNotifications,
    getTeacherAnalytics,
    getTeacherStudentStats,
    teacherSubmitForStudent
} = require('../controllers/teacherController');
const { getTeacherTasks, submitTask } = require('../controllers/hodController');
const { syllabusUpload } = require('../middleware/upload');
const {
    uploadSyllabus, getSyllabus, manageCoursePlan, getCoursePlans,
    manageTimetable, getTimetable, getMyTimetable, getStudentDueList,
    getProgressReport, getTeacherFeedback
} = require('../controllers/teacherDashboardController');

const router = express.Router();

const teacherAuth = [authMiddleware, authorizeRoles('Teacher', 'HOD', 'Principal')];
const studentAuth = [authMiddleware, authorizeRoles('Student')];

// ---- Student-facing routes ----
router.get('/student/assignments', studentAuth, getStudentAssignments);
router.get('/student/assignments/:id', studentAuth, getStudentAssignmentDetail);
router.put('/student/assignments/:id/submit', studentAuth, assignmentUpload.single('file'), studentSubmitAssignment);
router.get('/student/attendance', studentAuth, getStudentAttendance);
router.get('/student/notifications', studentAuth, getStudentNotifications);
router.get('/student/timetable', studentAuth, getTimetable);
router.get('/student/hod-tasks', studentAuth, getTeacherTasks);
router.put('/student/hod-tasks/:id/submit', studentAuth, assignmentUpload.single('file'), submitTask);

// ---- Assignments (teacher) ----
router.post('/assignments', teacherAuth, createAssignment);
router.get('/assignments', teacherAuth, getTeacherAssignments);
router.get('/assignments/:id', teacherAuth, getAssignmentById);
router.put('/assignments/:id', teacherAuth, updateAssignment);
router.delete('/assignments/:id', teacherAuth, deleteAssignment);
router.put('/assignments/:id/grade/:studentId', teacherAuth, gradeSubmission);
router.put('/assignments/:id/submit/:studentId', teacherAuth, teacherSubmitForStudent);

// ---- Attendance ----
router.post('/attendance', teacherAuth, markAttendance);
router.get('/attendance/student-summary', teacherAuth, getStudentAttendanceSummary);
router.get('/attendance', teacherAuth, getAttendanceRecords);
router.get('/class-students', teacherAuth, getClassStudents);

// ---- Internal Marks ----
router.post('/internal-marks', teacherAuth, enterInternalMarks);

// ---- Notifications ----
router.post('/notifications', teacherAuth, sendNotification);
router.get('/notifications', teacherAuth, getTeacherNotifications);
router.delete('/notifications/:id', teacherAuth, deleteNotification);

// ---- Analytics ----
router.get('/analytics', teacherAuth, getTeacherAnalytics);

// ---- Faculty Tasks (assigned by HOD) ----
router.get('/tasks', teacherAuth, getTeacherTasks);
router.put('/tasks/:id/submit', teacherAuth, assignmentUpload.single('file'), submitTask);

// ---- Syllabus ----
router.post('/syllabus', teacherAuth, syllabusUpload.single('file'), uploadSyllabus);
router.get('/syllabus', teacherAuth, getSyllabus);

// ---- Course Plan ----
router.post('/course-plan', teacherAuth, manageCoursePlan);
router.get('/course-plan', teacherAuth, getCoursePlans);

// ---- Timetable ----
router.post('/timetable', teacherAuth, manageTimetable);
router.get('/timetable', teacherAuth, getTimetable);
router.get('/my-timetable', teacherAuth, getMyTimetable);

// ---- Due List ----
router.get('/student-due-list', teacherAuth, getStudentDueList);

// ---- Progress Report ----
router.get('/progress-report/:studentId', teacherAuth, getProgressReport);
router.get('/student-directory-stats', teacherAuth, getTeacherStudentStats);

// ---- Feedback ----
router.get('/feedback', teacherAuth, getTeacherFeedback);

module.exports = router;
