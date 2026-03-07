const express = require('express');
const router = express.Router();
const { authMiddleware, authorizeRoles } = require('../middleware/auth');
const {
    assignTask,
    getAssignedTasks,
    updateTaskStatus
} = require('../controllers/hodController');

// All HOD routes require HOD role
router.use(authMiddleware, authorizeRoles('HOD'));

// Task routes
router.post('/tasks', assignTask);
router.get('/tasks', getAssignedTasks);
router.patch('/tasks/:id/status', updateTaskStatus);

module.exports = router;
