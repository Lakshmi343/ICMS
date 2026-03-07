const express = require('express');
const { body } = require('express-validator');
const { authMiddleware } = require('../middleware/auth');
const {
  adminLogin,
  userLogin,
  getMe,
  updateProfile,
  logout
} = require('../controllers/authController');

const router = express.Router();

// Admin Login
router.post('/admin/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], adminLogin);

// User Login (Student/Staff)
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], userLogin);

// Get current user profile
router.get('/me', authMiddleware, getMe);

// Update user profile
router.put('/profile', authMiddleware, updateProfile);

// Logout (client-side token removal)
router.post('/logout', logout);

module.exports = router;
