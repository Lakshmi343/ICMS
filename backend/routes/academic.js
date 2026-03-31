const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware, authorizeRoles } = require('../middleware/auth');
const {
    getDepartments,
    createDepartment,
    getDegreeTypes,
    createDegreeType,
    getCourses,
    createCourse
} = require('../controllers/academicController');

const {
    getSubjects,
    createSubject,
    createSubjectsBulk,
    updateSubject,
    deleteSubject,
    getTeacherSubjects
} = require('../controllers/subjectController');

const adminOrHOD = authorizeRoles('SuperAdmin', 'HOD');

// Departments
router.get('/departments', authMiddleware, getDepartments);
router.post('/departments', [authMiddleware, adminOrHOD], createDepartment);

// Degrees
router.get('/degrees', authMiddleware, getDegreeTypes);
router.post('/degrees', [authMiddleware, adminOrHOD], createDegreeType);

// Courses
router.get('/courses', authMiddleware, getCourses);
router.post('/courses', [authMiddleware, adminOrHOD], createCourse);

// Subjects
router.get('/subjects', authMiddleware, getSubjects);
router.get('/teacher-subjects/:teacherId', authMiddleware, getTeacherSubjects);
router.post('/subjects', [authMiddleware, adminOrHOD], createSubject);
router.post('/subjects/bulk', [authMiddleware, adminOrHOD], createSubjectsBulk);
router.put('/subjects/:id', [authMiddleware, adminOrHOD], updateSubject);
router.delete('/subjects/:id', [authMiddleware, adminOrHOD], deleteSubject);

module.exports = router;
