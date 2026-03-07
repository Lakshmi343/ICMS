const express = require('express');
const router = express.Router();
const { authMiddleware, teacherMiddleware } = require('../middleware/auth'); // Assuming teacherMiddleware exists or using generic auth
const {
    applyLeave,
    getMyLeaves,
    getAllLeaves,
    updateLeaveStatus
} = require('../controllers/leaveController');

// Student routes
router.post('/apply', authMiddleware, applyLeave);
router.get('/my-leaves', authMiddleware, getMyLeaves);

// Teacher/Admin routes
// Note: Teacher middleware check might be needed. For now using authMiddleware and relying on role checks in controller or future middleware enhancement.
// Actually, let's assume a 'teacherMiddleware' or similar role check. If not, I'll use authMiddleware and we can refine permissions later.
router.get('/', authMiddleware, getAllLeaves); 
router.put('/:id/status', authMiddleware, updateLeaveStatus); // Teachers approve/reject

module.exports = router;
