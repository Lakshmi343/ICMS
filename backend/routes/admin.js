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
  deleteAdmin
} = require('../controllers/adminController');

const router = express.Router();

// Get dashboard statistics
router.get('/dashboard', [authMiddleware, authorizeRoles('SuperAdmin', 'Accounts')], getDashboardStats);

// Get reports and analytics statistics
router.get('/reports', [authMiddleware, adminMiddleware], getReportsAnalytics);

// Count students matching academic criteria
router.post('/students/count', [authMiddleware, adminMiddleware], getMatchingStudentsCount);

// Create new admin (Public endpoint for initial admin creation)
router.post('/create', [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], createAdmin);

// Get all admins (SuperAdmin only)
router.get('/admins', [authMiddleware, adminMiddleware], getAdmins);

// Update admin profile
router.put('/profile', [
  authMiddleware,
  adminMiddleware,
  body('username').optional().trim().notEmpty().withMessage('Username cannot be empty'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required')
], updateAdminProfile);

// Change admin password
router.put('/change-password', [
  authMiddleware,
  adminMiddleware,
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], changeAdminPassword);

// Delete admin (SuperAdmin only)
router.delete('/:id', [authMiddleware, adminMiddleware], deleteAdmin);

module.exports = router;
