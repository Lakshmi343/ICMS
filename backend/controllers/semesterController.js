const SemesterRegistration = require('../models/SemesterRegistration');
const User = require('../models/User');
const Department = require('../models/Department');
const Course = require('../models/Course');

// Create semester registration request
const createSemesterRegistration = async (req, res) => {
    try {
        const {
            requestedSemester,
            requestedYear,
            department,
            course,
            documents
        } = req.body;

        const studentId = req.user._id;

        // Check if student has pending fees
        const FeePayment = require('../models/FeePayment');
        const pendingFees = await FeePayment.find({
            student: studentId,
            balanceAmount: { $gt: 0 }
        });

        if (pendingFees.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot register for semester. Please clear all pending fees first.',
                pendingFees: pendingFees.map(fee => ({
                    name: fee.feeStructure?.name || 'Unknown Fee',
                    balanceAmount: fee.balanceAmount
                }))
            });
        }

        // Get student's current info
        const student = await User.findById(studentId).populate('department course');
        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        // Check if there's already a pending request
        const existingRequest = await SemesterRegistration.findOne({
            student: studentId,
            status: { $in: ['Pending', 'Teacher_Reviewed'] }
        });

        if (existingRequest) {
            return res.status(400).json({
                success: false,
                message: 'You already have a pending semester registration request'
            });
        }

        // Create registration request
        const registration = new SemesterRegistration({
            student: studentId,
            currentSemester: student.semester,
            currentYear: student.year,
            requestedSemester,
            requestedYear,
            department: department || student.department._id,
            course: course || student.course._id,
            requestedBy: studentId,
            documents: documents || []
        });

        await registration.save();
        await registration.populate([
            { path: 'student', select: 'name email rollNumber' },
            { path: 'department', select: 'name' },
            { path: 'course', select: 'name' }
        ]);

        res.status(201).json({
            success: true,
            message: 'Semester registration request submitted successfully',
            registration
        });
    } catch (error) {
        console.error('Error creating semester registration:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get semester registrations for teachers
const getTeacherRegistrations = async (req, res) => {
    try {
        const { status, department } = req.query;
        const teacherId = req.user._id;

        // Build query
        let query = {};
        
        // Filter by teacher's department
        if (req.user.department) {
            query.department = req.user.department._id;
        } else if (department) {
            query.department = department;
        }

        // Filter by status
        if (status) {
            query.status = status;
        } else {
            // Default to pending and teacher reviewed
            query.status = { $in: ['Pending', 'Teacher_Reviewed'] };
        }

        const registrations = await SemesterRegistration.find(query)
            .populate('student', 'name email rollNumber')
            .populate('department', 'name')
            .populate('course', 'name')
            .populate('requestedBy', 'name')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: registrations.length,
            registrations
        });
    } catch (error) {
        console.error('Error fetching teacher registrations:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get semester registrations for HOD
const getHODRegistrations = async (req, res) => {
    try {
        const { status } = req.query;
        const hodId = req.user._id;

        // Build query
        let query = {};
        
        // Filter by HOD's department
        if (req.user.department) {
            query.department = req.user.department._id;
        }

        // Filter by status
        if (status) {
            query.status = status;
        } else {
            // Default to teacher reviewed
            query.status = 'Teacher_Reviewed';
        }

        const registrations = await SemesterRegistration.find(query)
            .populate('student', 'name email rollNumber')
            .populate('department', 'name')
            .populate('course', 'name')
            .populate('requestedBy', 'name')
            .populate('teacherReviewedBy', 'name')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: registrations.length,
            registrations
        });
    } catch (error) {
        console.error('Error fetching HOD registrations:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get student's registration requests
const getStudentRegistrations = async (req, res) => {
    try {
        const studentId = req.user._id;

        const registrations = await SemesterRegistration.find({ student: studentId })
            .populate('department', 'name')
            .populate('course', 'name')
            .populate('teacherReviewedBy', 'name')
            .populate('hodApprovedBy', 'name')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: registrations.length,
            registrations
        });
    } catch (error) {
        console.error('Error fetching student registrations:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Teacher review registration
const teacherReviewRegistration = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, comments } = req.body;
        const teacherId = req.user._id;

        if (!['Teacher_Reviewed', 'Rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status for teacher review'
            });
        }

        const registration = await SemesterRegistration.findById(id);
        if (!registration) {
            return res.status(404).json({
                success: false,
                message: 'Registration not found'
            });
        }

        if (registration.status !== 'Pending') {
            return res.status(400).json({
                success: false,
                message: 'Registration has already been reviewed'
            });
        }

        // Update registration
        registration.status = status;
        registration.teacherComments = comments || '';
        registration.teacherReviewedBy = teacherId;
        registration.teacherReviewedAt = new Date();

        if (status === 'Rejected') {
            registration.rejectionReason = comments || 'Rejected by teacher';
        }

        await registration.save();
        await registration.populate([
            { path: 'student', select: 'name email' },
            { path: 'teacherReviewedBy', select: 'name' }
        ]);

        res.json({
            success: true,
            message: `Registration ${status.toLowerCase()} successfully`,
            registration
        });
    } catch (error) {
        console.error('Error in teacher review:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// HOD approve/reject registration
const hodApproveRegistration = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, comments } = req.body;
        const hodId = req.user._id;

        if (!['HOD_Approved', 'HOD_Rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status for HOD approval'
            });
        }

        const registration = await SemesterRegistration.findById(id);
        if (!registration) {
            return res.status(404).json({
                success: false,
                message: 'Registration not found'
            });
        }

        if (registration.status !== 'Teacher_Reviewed') {
            return res.status(400).json({
                success: false,
                message: 'Registration must be reviewed by teacher first'
            });
        }

        // Update registration
        registration.status = status;
        registration.hodComments = comments || '';
        registration.hodApprovedBy = hodId;
        registration.hodApprovedAt = new Date();

        if (status === 'HOD_Rejected') {
            registration.rejectionReason = comments || 'Rejected by HOD';
        }

        await registration.save();

        // If approved, update student's semester and year
        if (status === 'HOD_Approved') {
            await User.findByIdAndUpdate(registration.student, {
                semester: registration.requestedSemester,
                year: registration.requestedYear
            });

            // Mark registration as completed
            registration.status = 'Completed';
            registration.completedAt = new Date();
            await registration.save();
        }

        await registration.populate([
            { path: 'student', select: 'name email' },
            { path: 'hodApprovedBy', select: 'name' }
        ]);

        res.json({
            success: true,
            message: `Registration ${status.toLowerCase()} successfully`,
            registration
        });
    } catch (error) {
        console.error('Error in HOD approval:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Check if student can register (no pending fees)
const checkRegistrationEligibility = async (req, res) => {
    try {
        const studentId = req.user._id;

        // Check pending fees
        const FeePayment = require('../models/FeePayment');
        const pendingFees = await FeePayment.find({
            student: studentId,
            balanceAmount: { $gt: 0 }
        });

        // Check existing pending requests
        const existingRequest = await SemesterRegistration.findOne({
            student: studentId,
            status: { $in: ['Pending', 'Teacher_Reviewed'] }
        });

        const hasPendingFees = pendingFees.length > 0;
        const hasPendingRequest = !!existingRequest;

        res.json({
            success: true,
            canRegister: !hasPendingFees && !hasPendingRequest,
            pendingFees: pendingFees.map(fee => ({
                name: fee.feeStructure?.name || 'Unknown Fee',
                balanceAmount: fee.balanceAmount,
                dueDate: fee.dueDate
            })),
            hasPendingRequest,
            pendingRequest: existingRequest,
            message: hasPendingFees ? 
                'Please clear all pending fees before registering for semester' :
                hasPendingRequest ? 
                'You already have a pending registration request' :
                'You are eligible to register for next semester'
        });
    } catch (error) {
        console.error('Error checking eligibility:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

module.exports = {
    createSemesterRegistration,
    getTeacherRegistrations,
    getHODRegistrations,
    getStudentRegistrations,
    teacherReviewRegistration,
    hodApproveRegistration,
    checkRegistrationEligibility
};
