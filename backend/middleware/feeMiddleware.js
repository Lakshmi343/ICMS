const User = require('../models/User');
const FeePayment = require('../models/FeePayment');

// Middleware to check if student's services are restricted due to fee issues
const feeStatusCheck = async (req, res, next) => {
    try {
        // Skip fee check for non-students or admin users
        if (!req.user || req.user.role !== 'Student') {
            return next();
        }

        // Get current academic year and semester
        const currentAcademicYear = new Date().getFullYear() + '-' + (new Date().getFullYear() + 1);
        const currentSemester = new Date().getMonth() < 6 ? '1' : '2';

        // Check if student has any overdue fees
        const overduePayments = await FeePayment.find({
            student: req.user._id,
            academicYear: currentAcademicYear,
            semester: currentSemester,
            paymentStatus: 'overdue'
        });

        // Check if student's services are restricted
        const student = await User.findById(req.user._id);
        
        if (student.servicesRestricted || overduePayments.length > 0) {
            return res.status(403).json({
                success: false,
                message: 'Access restricted due to fee payment issues',
                feeStatus: student.feeStatus,
                restrictionReason: student.restrictionReason || 'Fee payment overdue',
                requiresPayment: true
            });
        }

        next();
    } catch (error) {
        console.error('Fee status check error:', error);
        // Allow access if there's an error in fee checking
        next();
    }
};

// Middleware to check fee status with grace period
const feeStatusCheckWithGrace = async (req, res, next) => {
    try {
        // Skip fee check for non-students or admin users
        if (!req.user || req.user.role !== 'Student') {
            return next();
        }

        // Get current academic year and semester
        const currentAcademicYear = new Date().getFullYear() + '-' + (new Date().getFullYear() + 1);
        const currentSemester = new Date().getMonth() < 6 ? '1' : '2';

        // Check if student has any overdue fees beyond grace period
        const gracePeriodDays = 7; // 7 days grace period
        const gracePeriodEnd = new Date();
        gracePeriodEnd.setDate(gracePeriodEnd.getDate() - gracePeriodDays);

        const overduePayments = await FeePayment.find({
            student: req.user._id,
            academicYear: currentAcademicYear,
            semester: currentSemester,
            paymentStatus: 'overdue',
            dueDate: { $lt: gracePeriodEnd }
        });

        // Check if student's services are restricted
        const student = await User.findById(req.user._id);
        
        if (student.servicesRestricted || overduePayments.length > 0) {
            return res.status(403).json({
                success: false,
                message: 'Access restricted due to fee payment issues',
                feeStatus: student.feeStatus,
                restrictionReason: student.restrictionReason || 'Fee payment overdue',
                requiresPayment: true,
                gracePeriodExpired: true
            });
        }

        next();
    } catch (error) {
        console.error('Fee status check error:', error);
        // Allow access if there's an error in fee checking
        next();
    }
};

// Middleware to get student fee status (for display purposes)
const getStudentFeeStatus = async (req, res, next) => {
    try {
        if (!req.user || req.user.role !== 'Student') {
            return next();
        }

        const currentAcademicYear = new Date().getFullYear() + '-' + (new Date().getFullYear() + 1);
        const currentSemester = new Date().getMonth() < 6 ? '1' : '2';

        const feePayments = await FeePayment.find({
            student: req.user._id,
            academicYear: currentAcademicYear,
            semester: currentSemester
        }).populate('feeStructure', 'name dueDate');

        const student = await User.findById(req.user._id);

        req.feeStatus = {
            feeStatus: student.feeStatus,
            servicesRestricted: student.servicesRestricted,
            restrictionReason: student.restrictionReason,
            currentPayments: feePayments,
            hasOverdue: feePayments.some(p => p.paymentStatus === 'overdue'),
            hasUnpaid: feePayments.some(p => ['unpaid', 'overdue'].includes(p.paymentStatus))
        };

        next();
    } catch (error) {
        console.error('Get student fee status error:', error);
        req.feeStatus = {
            feeStatus: 'unknown',
            servicesRestricted: false,
            restrictionReason: '',
            currentPayments: [],
            hasOverdue: false,
            hasUnpaid: false
        };
        next();
    }
};

module.exports = {
    feeStatusCheck,
    feeStatusCheckWithGrace,
    getStudentFeeStatus
};
