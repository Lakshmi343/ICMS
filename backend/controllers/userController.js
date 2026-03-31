const { validationResult } = require('express-validator');
const User = require('../models/User');
const { sendUserRegistrationEmail } = require('../services/emailService');


const getUsers = async (req, res) => {
  try {
    const { role, department, status, search, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (role && role !== 'undefined' && role !== 'All') filter.role = role;
    if (department) filter.department = department;
    if (status) filter.status = status;

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const users = await User.find(filter)
      .select('-password')
      .populate('department', 'name code')
      .limit(limitNum)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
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


const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }


    if (req.user.role !== 'SuperAdmin' && req.user._id.toString() !== user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


const createUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, email, password, role, department, status = 'Active', degree, course, year, semester } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }


    const rolesRequiringDepartment = ['Teacher', 'HOD', 'Student'];
    if (rolesRequiringDepartment.includes(role) && !department) {
      return res.status(400).json({
        success: false,
        message: `Department is required for ${role} role`
      });
    }

    let generatedStudentId = undefined;
    if (role === 'Student') {
      const currentYear = new Date().getFullYear();
      const lastStudent = await User.findOne({
        role: 'Student',
        studentId: new RegExp(`^STU${currentYear}`)
      }).sort({ studentId: -1 });

      if (lastStudent && lastStudent.studentId) {
        const lastSequence = parseInt(lastStudent.studentId.slice(-4));
        generatedStudentId = `STU${currentYear}${(lastSequence + 1).toString().padStart(4, '0')}`;
      } else {
        generatedStudentId = `STU${currentYear}0001`;
      }
    }

    const user = await User.create({
      name,
      email,
      password,
      plainPassword: password, // Store for admin view
      role,
      department: rolesRequiringDepartment.includes(role) ? department : null,
      status,
      studentId: generatedStudentId,
      degree: role === 'Student' ? degree : undefined,
      course: role === 'Student' ? course : undefined,
      year: role === 'Student' ? year : undefined,
      semester: role === 'Student' ? semester : undefined
    });

    // 🟢 AUTOMATICALLY ASSIGN SUBJECTS (If Student)
    if (role === 'Student' && department && course && year && semester) {
      const Subject = require('../models/Subject');
      const subjects = await Subject.find({
        department,
        course,
        year: Number(year),
        semester: semester.toString(),
        status: 'Active'
      });
      if (subjects.length > 0) {
        user.subjects = subjects.map(s => s._id);
        await user.save();
      }
    }

    const userResponse = await User.findById(user._id).select('-password');

    // Send email with login credentials
    sendUserRegistrationEmail(userResponse, password).catch(err => {
      console.error('Failed to send registration email:', err);
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


const updateUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }


    if (req.user.role !== 'SuperAdmin' && req.user._id.toString() !== user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const { name, email, role, department, degree, course, year, semester, status, password } = req.body;


    if (name) user.name = name;
    if (email) user.email = email;
    if (password) {
      user.password = password;
      user.plainPassword = password;
    }
    if (role && req.user.role === 'SuperAdmin') user.role = role;
    if (department) user.department = department;
    if (degree) user.degree = degree;
    if (course) user.course = course;
    if (year) user.year = year;
    if (semester) user.semester = semester;
    if (status && req.user.role === 'SuperAdmin') user.status = status;

    // 🟢 AUTOMATICALLY RE-ASSIGN SUBJECTS IF ACADEMIC INFO CHANGED
    if (user.role === 'Student' && (department || course || year || semester)) {
      const Subject = require('../models/Subject');
      const subjects = await Subject.find({
        department: user.department,
        course: user.course,
        year: Number(user.year),
        semester: user.semester?.toString(),
        status: 'Active'
      });
      user.subjects = subjects.map(s => s._id);
    }

    await user.save();

    const userResponse = await User.findById(user._id).select('-password');

    res.json({
      success: true,
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


const getUsersByRole = async (req, res) => {
  try {
    const { role } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const validRoles = ['Student', 'Teacher', 'HOD', 'Principal', 'PlacementOfficer', 'Accounts'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const users = await User.find({ role })
      .select('-password')
      .limit(limitNum)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments({ role });

    res.json({
      success: true,
      users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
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


const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Active', 'Inactive'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.status = status;
    await user.save();

    const userResponse = await User.findById(user._id).select('-password');

    res.json({
      success: true,
      user: userResponse,
      message: `User status updated to ${status}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get all users (public endpoint - no auth required)
const getAllUsersPublic = async (req, res) => {
  try {
    // Get all users, exclude password field
    const users = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'All users retrieved successfully',
      data: users,
      count: users.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users',
      error: error.message
    });
  }
};

// Update student profile (for students)
const updateStudentProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const {
      phone, address, gender, dob, fatherName, motherName,
      bloodGroup, previousSchool, previousBoard, ninthPercentage,
      tenthPercentage, twelfthPercentage
    } = req.body;

    // Update personal details
    if (phone) user.phone = phone;
    if (address) user.address = address;
    if (gender) user.gender = gender;
    if (dob) user.dob = dob;
    if (fatherName) user.fatherName = fatherName;
    if (motherName) user.motherName = motherName;
    if (bloodGroup) user.bloodGroup = bloodGroup;

    // Update academic history
    if (previousSchool) user.previousSchool = previousSchool;
    if (previousBoard) user.previousBoard = previousBoard;
    if (tenthPercentage) user.tenthPercentage = tenthPercentage;
    if (twelfthPercentage) user.twelfthPercentage = twelfthPercentage;

    // Handle document uploads if any
    if (req.files) {
      if (!user.documents) user.documents = {};
      if (req.files.tenthCertificate) {
        user.documents.tenthCertificate = req.files.tenthCertificate[0].path;
      }
      if (req.files.twelfthCertificate) {
        user.documents.twelfthCertificate = req.files.twelfthCertificate[0].path;
      }
      if (req.files.idProof) {
        user.documents.idProof = req.files.idProof[0].path;
      }
      if (req.files.otherCertificates) {
        user.documents.otherCertificates = req.files.otherCertificates.map(f => f.path);
      }
    }

    user.profileVerificationStatus = 'Pending'; // Change status to pending once updated
    await user.save();

    res.json({
      success: true,
      message: 'Profile updated and sent for verification',
      user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Verify student profile (for Admin)
const verifyStudentProfile = async (req, res) => {
  try {
    const { status, comments } = req.body;
    const { id } = req.params;

    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const user = await User.findById(id);
    if (!user || user.role !== 'Student') {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    user.profileVerificationStatus = status;
    user.verificationComments = comments;
    await user.save();

    res.json({
      success: true,
      message: `Profile ${status} successfully`,
      user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Get teachers in HOD's department
const getDepartmentTeachers = async (req, res) => {
  try {
    // req.user.department might be populated (object) or just ID
    const departmentId = req.user.department?._id || req.user.department;

    if (!departmentId) {
      return res.status(400).json({
        success: false,
        message: 'You are not assigned to any department'
      });
    }

    const teachers = await User.find({
      role: 'Teacher',
      department: departmentId
    })
      .select('-password')
      .populate('department', 'name code')
      .populate('subjects', 'name code semester year');

    res.json({
      success: true,
      data: teachers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Assign subjects to a teacher (HOD only)
const assignSubjectsToTeacher = async (req, res) => {
  try {
    const { teacherId } = req.params;
    const { subjects } = req.body;

    const teacher = await User.findById(teacherId);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    // Security check: If HOD, must be same department
    const hodDeptId = req.user.department?._id || req.user.department;
    const teacherDeptId = teacher.department?._id || teacher.department;

    if (req.user.role === 'HOD' && hodDeptId.toString() !== teacherDeptId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only assign subjects to teachers in your department'
      });
    }

    teacher.subjects = subjects;
    await teacher.save();

    const updatedTeacher = await User.findById(teacherId)
      .select('-password')
      .populate('subjects', 'name code');

    res.json({
      success: true,
      message: 'Subjects assigned successfully',
      teacher: updatedTeacher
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
};
