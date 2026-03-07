const express = require('express');
const { body } = require('express-validator');
const { authMiddleware, adminMiddleware, authorizeRoles } = require('../middleware/auth');
const {
    createExam,
    getExams,
    getExamById,
    updateExam,
    deleteExam,
    getStudentExams,
    addExamResults,
    getExamStats
} = require('../controllers/examController');

const router = express.Router();

// Exam management routes (Admin + Teacher + HOD + Principal)
router.post('/', [
    authMiddleware,
    authorizeRoles('Teacher', 'HOD', 'Principal'),
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('examType').isIn(['Internal', 'External', 'Midterm', 'Final', 'Practical', 'Viva', 'Assignment']).withMessage('Invalid exam type'),
    body('department').notEmpty().withMessage('Department is required'),
    body('course').notEmpty().withMessage('Course is required'),
    body('semester').isInt({ min: 1, max: 10 }).withMessage('Semester must be between 1 and 10'),
    body('year').isInt({ min: 1, max: 4 }).withMessage('Year must be between 1 and 4'),
    body('examDate').isISO8601().withMessage('Valid exam date is required'),
    body('startTime').notEmpty().withMessage('Start time is required'),
    body('endTime').notEmpty().withMessage('End time is required'),
    body('duration').notEmpty().withMessage('Duration is required'),
    body('venue').trim().notEmpty().withMessage('Venue is required'),
    body('maxMarks').isInt({ min: 1 }).withMessage('Max marks must be at least 1'),
    body('passingMarks').isInt({ min: 0 }).withMessage('Passing marks must be at least 0')
], createExam);

router.get('/', [authMiddleware, authorizeRoles('Teacher', 'HOD', 'Principal')], getExams); // Admin/Staff view
router.get('/stats', [authMiddleware, authorizeRoles('Teacher', 'HOD', 'Principal')], getExamStats);
router.get('/:id', [authMiddleware, authorizeRoles('Teacher', 'HOD', 'Principal', 'Student')], getExamById); // Students can view specific exam details

router.put('/:id', [
    authMiddleware,
    authorizeRoles('Teacher', 'HOD', 'Principal'),
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
    body('examType').optional().isIn(['Internal', 'External', 'Midterm', 'Final', 'Practical', 'Viva', 'Assignment']).withMessage('Invalid exam type'),
    body('semester').optional().isInt({ min: 1, max: 10 }).withMessage('Semester must be between 1 and 10'),
    body('year').optional().isInt({ min: 1, max: 4 }).withMessage('Year must be between 1 and 4'),
    body('maxMarks').optional().isInt({ min: 1 }).withMessage('Max marks must be at least 1'),
    body('passingMarks').optional().isInt({ min: 0 }).withMessage('Passing marks must be at least 0')
], updateExam);

router.delete('/:id', [authMiddleware, authorizeRoles('Teacher', 'HOD', 'Principal')], deleteExam);

// Results management
router.post('/:id/results', [
    authMiddleware,
    authorizeRoles('Teacher', 'HOD', 'Principal'),
    body('results').isArray().withMessage('Results must be an array'),
    body('results.*.student').notEmpty().withMessage('Student ID is required for each result'),
    body('results.*.marksObtained').isInt({ min: 0 }).withMessage('Marks obtained must be a non-negative integer')
], addExamResults);

// Student exam routes
router.get('/student/exams', authMiddleware, getStudentExams);

module.exports = router;
