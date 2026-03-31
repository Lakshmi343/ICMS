const express = require('express');
const { body } = require('express-validator');
const { authMiddleware, adminMiddleware, authorizeRoles } = require('../middleware/auth');
const { 
  getDashboardStats,
  getReportsAnalytics,
  getMatchingStudentsCount,
  createAdmin,
  getAdmins,
  updateAdminProfile,
  changeAdminPassword,
  deleteAdmin,
  getFeeCreationStatus,
  toggleFeeCreation
} = require('../controllers/adminController');

const router = express.Router();


router.get('/dashboard', [authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD')], getDashboardStats);


router.get('/reports', [authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD')], getReportsAnalytics);

router.post('/students/count', [authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD')], getMatchingStudentsCount);


router.post('/create', [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], createAdmin);


router.get('/admins', [authMiddleware, adminMiddleware], getAdmins);


router.put('/profile', [
  authMiddleware,
  adminMiddleware,
  body('username').optional().trim().notEmpty().withMessage('Username cannot be empty'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required')
], updateAdminProfile);


router.put('/change-password', [ authMiddleware, adminMiddleware, body('currentPassword').notEmpty().withMessage('Current password is required'), body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')], changeAdminPassword);


router.delete('/:id', [authMiddleware, adminMiddleware], deleteAdmin);

// Settings routes
router.get('/settings/fee-creation', [authMiddleware, adminMiddleware], getFeeCreationStatus);
router.put('/settings/fee-creation', [authMiddleware, adminMiddleware], toggleFeeCreation);

module.exports = router;
