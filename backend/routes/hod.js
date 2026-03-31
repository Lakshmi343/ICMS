const express = require('express');
const router = express.Router();
const { authMiddleware, authorizeRoles } = require('../middleware/auth');
const { assignmentUpload } = require('../middleware/upload');
const {
    assignTask,
    getAssignedTasks,
    updateTaskStatus,
    getStudentAcademicProgress,
    getDepartmentUsers,
    getHODDashboardStats
} = require('../controllers/hodController');
const {
    getHODTimetable,
    saveHODTimetable
} = require('../controllers/timetableController');

// All HOD routes require HOD role
router.use(authMiddleware, authorizeRoles('HOD'));

// Task routes
router.post('/tasks', assignmentUpload.single('file'), assignTask);
router.get('/tasks', getAssignedTasks);
router.patch('/tasks/:id/status', updateTaskStatus);

// Academic Monitoring
router.get('/academic-monitoring', getStudentAcademicProgress);
router.get('/dept-users', getDepartmentUsers);
router.get('/dashboard-stats', getHODDashboardStats);

// Timetable routes
router.get('/timetable', getHODTimetable);
router.post('/timetable', saveHODTimetable);

module.exports = router;
