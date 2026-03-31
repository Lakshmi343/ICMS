const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const semesterController = require('../controllers/semesterController');
const { authorizeRoles } = require('../middleware/auth');

// Student routes
router.post('/register', authMiddleware, semesterController.createSemesterRegistration);
router.get('/my-requests', authMiddleware, semesterController.getStudentRegistrations);
router.get('/check-eligibility', authMiddleware, semesterController.checkRegistrationEligibility);

// Teacher routes
router.get('/teacher/requests', authMiddleware, authorizeRoles('Teacher', 'HOD'), semesterController.getTeacherRegistrations);
router.put('/teacher/review/:id', authMiddleware, authorizeRoles('Teacher', 'HOD'), semesterController.teacherReviewRegistration);

// HOD routes
router.get('/hod/requests', authMiddleware, authorizeRoles('HOD'), semesterController.getHODRegistrations);
router.put('/hod/approve/:id', authMiddleware, authorizeRoles('HOD'), semesterController.hodApproveRegistration);

module.exports = router;
