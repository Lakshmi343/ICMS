const express = require('express');
const router = express.Router();
const { authMiddleware, authorizeRoles } = require('../middleware/auth');
const {
    createMark, updateMark, deleteMark, getDepartmentMarksForTeacher, getStudentMarks
} = require('../controllers/markController');
const {
    getStudentExamMarks
} = require('../controllers/examController');

const teacherAuth = [authMiddleware, authorizeRoles('Teacher', 'HOD', 'Principal')];
const studentAuth = [authMiddleware, authorizeRoles('Student')];

router.post('/', teacherAuth, createMark);
router.put('/:id', teacherAuth, updateMark);
router.delete('/:id', teacherAuth, deleteMark);
router.get('/teacher/department', teacherAuth, getDepartmentMarksForTeacher);
router.get('/student/:studentId', authMiddleware, getStudentMarks);
router.get('/student/:studentId/exam-marks', authMiddleware, getStudentExamMarks);

module.exports = router;
