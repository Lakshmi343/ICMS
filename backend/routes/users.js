const express = require('express');
const { body } = require('express-validator');
const { authMiddleware, adminMiddleware, authorizeRoles } = require('../middleware/auth');
const { studentDocUpload } = require('../middleware/upload');
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getUsersByRole,
  updateUserStatus,
  getAllUsersPublic,
  updateStudentProfile,
  verifyStudentProfile,
  getDepartmentTeachers,
  assignSubjectsToTeacher
} = require('../controllers/userController');

const router = express.Router();

router.get('/all', getAllUsersPublic);
router.get('/', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'HOD', 'Principal', 'Teacher'), getUsers);
router.get('/role/:role', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'HOD', 'Principal', 'Teacher'), getUsersByRole);

// Student Profile Routes
router.post('/update-profile', authMiddleware, studentDocUpload.fields([
  { name: 'tenthCertificate', maxCount: 1 },
  { name: 'twelfthCertificate', maxCount: 1 },
  { name: 'idProof', maxCount: 1 },
  { name: 'otherCertificates', maxCount: 5 }
]), updateStudentProfile);

router.patch('/verify-profile/:id', [authMiddleware, adminMiddleware], verifyStudentProfile);

// HOD Teacher Assignment Routes
router.get('/department-teachers', [authMiddleware, authorizeRoles('HOD')], getDepartmentTeachers);
router.patch('/assign-subjects/:teacherId', [authMiddleware, authorizeRoles('HOD', 'SuperAdmin')], assignSubjectsToTeacher);

router.get('/:id', authMiddleware, getUser);

router.post('/', [
  authMiddleware,
  adminMiddleware,
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['Student', 'Teacher', 'HOD', 'Principal', 'PlacementOfficer', 'Accounts']).withMessage('Invalid role'),
  body('department').if(body('role').isIn(['Teacher', 'HOD'])).notEmpty().withMessage('Department is required for this role')
], createUser);

router.put('/:id', [
  authMiddleware,
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('role').optional().isIn(['Student', 'Teacher', 'HOD', 'Principal', 'PlacementOfficer', 'Accounts']).withMessage('Invalid role'),
  body('status').optional().isIn(['Active', 'Inactive']).withMessage('Invalid status')
], updateUser);

router.patch('/:id/status', [
  authMiddleware,
  adminMiddleware,
  body('status').isIn(['Active', 'Inactive']).withMessage('Invalid status')
], updateUserStatus);

router.delete('/:id', [authMiddleware, adminMiddleware], deleteUser);

module.exports = router;
