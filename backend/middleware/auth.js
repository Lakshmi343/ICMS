const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');

// JWT Authentication Middleware
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Try to find admin first (for admin routes priority), then user
    let user = await Admin.findById(decoded.id).select('-password');

    if (!user) {
      user = await User.findById(decoded.id)
        .select('-password')
        .populate('department', 'name')
        .populate('course', 'name code')
        .populate('degree', 'name code')
        .populate('subjects', 'name code semester year');
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid token.' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token.' });
  }
};

// Admin Role Middleware
const adminMiddleware = async (req, res, next) => {
  try {
    // Check if user is admin (req.user is already populated by authMiddleware)
    // If authMiddleware found an Admin document, req.user is that document.
    // If it found a User document, req.user is that User document.

    // We can check the role or check if the ID exists in Admin collection again
    // But since we already queried the DB in authMiddleware, we should trust req.user if it IS an admin.

    // However, to be safe and consistent with previous logic:
    if (req.user.role === 'SuperAdmin') {
      req.admin = req.user;
      return next();
    }

    // Fallback: Check DB if for some reason role isn't clear or to double check
    const admin = await Admin.findById(req.user._id);

    if (!admin) {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }

    req.admin = admin;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error in admin verification.' });
  }
};

// Teacher or HOD Role Middleware
const teacherOrHODMiddleware = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const allowedRoles = ['Teacher', 'HOD'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Only Teachers and HODs can perform this action.' });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error in role verification.' });
  }
};

// Check for specific roles
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Allow SuperAdmin or if user has one of the required roles
    if (req.user.role === 'SuperAdmin' || roles.includes(req.user.role)) {
      next();
    } else {
      return res.status(403).json({
        message: `User role ${req.user.role} is not authorized to access this route`
      });
    }
  };
};

module.exports = { authMiddleware, adminMiddleware, teacherOrHODMiddleware, authorizeRoles };
