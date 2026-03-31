const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Admin = require('../models/Admin');
const User = require('../models/User');
const FeePayment = require('../models/FeePayment');
const Department = require('../models/Department');
const SystemSetting = require('../models/SystemSetting');


const getDashboardStats = async (req, res) => {
  try {

    const userStats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get total users
    const totalUsers = await User.countDocuments();

    // Get active vs inactive users
    const statusStats = await User.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get top-level fee stats
    const feeSummary = await FeePayment.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$paidAmount' },
          totalPending: { $sum: '$balanceAmount' },
          totalStudentsPaid: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, 1, 0] } },
          totalStudentsPending: { $sum: { $cond: [{ $ne: ['$paymentStatus', 'paid'] }, 1, 0] } }
        }
      }
    ]);

    const feeStats = feeSummary[0] || {
      totalRevenue: 0,
      totalPending: 0,
      totalStudentsPaid: 0,
      totalStudentsPending: 0
    };

    res.json({
      success: true,
      data: {
        totalUsers,
        userStats,
        statusStats,
        feeStats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getReportsAnalytics = async (req, res) => {
  try {
    // 1. Total Revenue
    const payments = await FeePayment.find({ paymentStatus: { $in: ['paid', 'partial'] } });
    const totalRevenue = payments.reduce((sum, payment) => sum + (payment.paidAmount || 0), 0);

    // 2. Student Intake (total active students)
    const studentIntake = await User.countDocuments({ role: 'Student', status: 'Active' });

    // 3. Active Staff (total active teachers, HODs, Principals)
    const activeStaff = await User.countDocuments({ role: { $in: ['Teacher', 'HOD', 'Principal'] }, status: 'Active' });

    // 4. Departmental Distribution
    const deptDistributionRaw = await User.aggregate([
      { $match: { role: 'Student', status: 'Active' } },
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);

    const departments = await Department.find();
    const departmentalDistribution = deptDistributionRaw.map(item => {
      const dept = departments.find(d => d._id.toString() === (item._id || '').toString());
      return {
        name: dept ? dept.name : 'Unknown',
        value: item.count
      };
    });

    res.json({
      success: true,
      data: {
        totalRevenue,
        studentIntake,
        passPercentage: 88.4, // Provide a default or calc if exams exist
        activeStaff,
        departmentalDistribution
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching reports',
      error: error.message
    });
  }
};

const getMatchingStudentsCount = async (req, res) => {
  try {
    const { degreeType, department, course, year, semester } = req.body;

    console.log('Counting matching students for:', {
      degreeType, department, course, year, semester
    });

    const query = { role: 'Student', status: 'Active' };

    if (degreeType) {
      const id = degreeType?._id || degreeType;
      if (mongoose.Types.ObjectId.isValid(id)) {
        query.degree = id;
      }
    }

    if (department) {
      const deptArray = Array.isArray(department) ? department : [department];
      const validDepts = deptArray.filter(id => mongoose.Types.ObjectId.isValid(id));
      if (validDepts.length > 0) {
        query.department = { $in: validDepts };
      }
    }

    if (course) {
      const courseArray = Array.isArray(course) ? course : [course];
      const validCourses = courseArray.filter(id => mongoose.Types.ObjectId.isValid(id));
      if (validCourses.length > 0) {
        query.course = { $in: validCourses };
      }
    }

    if (year) {
      const yearArray = Array.isArray(year) ? year.map(Number) : [Number(year)];
      query.year = { $in: yearArray };
    }

    if (semester) {
      const semStr = semester.toString().replace('Semester ', '').trim();
      query.semester = {
        $in: [
          semester,
          `Semester ${semester}`,
          semStr,
          `Semester ${semStr}`
        ]
      };
    }

    console.log('Generated Query:', JSON.stringify(query, null, 2));

    const count = await User.countDocuments(query);
    console.log(`Found ${count} matching students`);

    res.json({
      success: true,
      count: count
    });
  } catch (error) {
    console.error('Error counting matching students:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


const createAdmin = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, email, password, role } = req.body;


    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: 'Admin with this email already exists'
      });
    }

    const admin = await Admin.create({
      name,
      email,
      password,
      role: role || 'Admin'
    });

    res.status(201).json({
      success: true,
      message: 'Admin created successfully',
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get all admins
// @route   GET /api/admin/admins
// @access  Private/Admin
const getAdmins = async (req, res) => {
  try {
    const admins = await Admin.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      admins
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update admin profile
// @route   PUT /api/admin/profile
// @access  Private/Admin
const updateAdminProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { username, email } = req.body;
    const adminId = req.user._id;

    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }


    if (email && email !== admin.email) {
      const existingAdmin = await Admin.findOne({ email });
      if (existingAdmin) {
        return res.status(400).json({
          success: false,
          message: 'Email already exists'
        });
      }
      admin.email = email;
    }

    if (username && username !== admin.username) {
      const existingAdmin = await Admin.findOne({ username });
      if (existingAdmin) {
        return res.status(400).json({
          success: false,
          message: 'Username already exists'
        });
      }
      admin.username = username;
    }

    await admin.save();

    const adminResponse = await Admin.findById(admin._id).select('-password');

    res.json({
      success: true,
      admin: adminResponse,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


const changeAdminPassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;
    const adminId = req.user._id;

    const admin = await Admin.findById(adminId).select('+password');
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }


    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }


    admin.password = newPassword;
    await admin.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


const deleteAdmin = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    // Prevent self-deletion
    if (admin._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    await Admin.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Admin deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get fee creation setting status
// @route   GET /api/admin/settings/fee-creation
// @access  Private/Admin
const getFeeCreationStatus = async (req, res) => {
  try {
    let setting = await SystemSetting.findOne({ key: 'feeCreationEnabled' });
    if (!setting) {
      setting = await SystemSetting.create({
        key: 'feeCreationEnabled',
        value: true,
        description: 'Enable or disable fee creation by Accounts users'
      });
    }
    
    res.json({
      success: true,
      enabled: setting.value
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Toggle fee creation setting
// @route   PUT /api/admin/settings/fee-creation
// @access  Private/Admin
const toggleFeeCreation = async (req, res) => {
  try {
    const { enabled } = req.body;
    
    let setting = await SystemSetting.findOne({ key: 'feeCreationEnabled' });
    if (!setting) {
      setting = new SystemSetting({
        key: 'feeCreationEnabled',
        description: 'Enable or disable fee creation by Accounts users'
      });
    }
    
    setting.value = enabled === true || enabled === 'true';
    await setting.save();
    
    res.json({
      success: true,
      message: `Fee creation has been ${setting.value ? 'enabled' : 'disabled'}`,
      enabled: setting.value
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

module.exports = {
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
};
