const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long']
  },
  plainPassword: {
    type: String,
    default: '' // To allow admins to view created passwords
  },
  role: {
    type: String,
    enum: ['Student', 'Teacher', 'HOD', 'Principal', 'PlacementOfficer', 'Accounts'],
    required: [true, 'Role is required']
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: function () {
      return ['Teacher', 'HOD', 'Student'].includes(this.role);
    }
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  // Academic Details (For Students)
  degree: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DegreeType'
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  year: {
    type: Number
  },
  semester: {
    type: String
  },
  phone: {
    type: String
  },
  address: {
    type: String
  },
  // Student Identification
  studentId: {
    type: String,
    unique: true,
    sparse: true // Only unique if present (others roles won't have it)
  },
  profileVerificationStatus: {
    type: String,
    enum: ['Pending', 'Verified', 'Rejected', 'Not Submitted'],
    default: 'Not Submitted'
  },
  verificationComments: {
    type: String
  },
  // Personal Details (For Students)
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other']
  },
  dob: {
    type: Date
  },
  fatherName: {
    type: String
  },
  motherName: {
    type: String
  },
  bloodGroup: {
    type: String
  },
  // Academic History (For Students)
  previousSchool: {
    type: String
  },
  previousBoard: {
    type: String
  },
  tenthPercentage: {
    type: Number
  },
  twelfthPercentage: {
    type: Number
  },
  // Document Uploads (URLs/Paths)
  documents: {
    tenthCertificate: String,
    twelfthCertificate: String,
    idProof: String,
    otherCertificates: [String]
  },
  // Fee related fields
  feeStatus: {
    type: String,
    enum: ['paid', 'unpaid', 'partial', 'overdue'],
    default: 'unpaid'
  },
  lastFeePaymentDate: {
    type: Date
  },
  servicesRestricted: {
    type: Boolean,
    default: false
  },
  restrictionReason: {
    type: String,
    default: ''
  },
  subjects: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject'
  }]
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
