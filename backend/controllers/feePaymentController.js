const FeePayment = require('../models/FeePayment');
const FeeStructure = require('../models/FeeStructure');
const User = require('../models/User');

// @desc    Get student fee details
// @route   GET /api/fee/student/:studentId
// @access  Private
const getStudentFeeDetails = async (req, res) => {
    try {
        const { studentId } = req.params;
        const { academicYear, semester } = req.query;

        const filter = { student: studentId };
        if (academicYear) filter.academicYear = academicYear;
        if (semester) {
            const semStr = semester.toString().replace('Semester ', '');
            filter.semester = { $in: [semester, `Semester ${semester}`, semStr] };
        }

        const feePayments = await FeePayment.find(filter)
            .populate('feeStructure', 'name dueDate feeComponents')
            .populate('student', 'name email')
            .sort({ academicYear: -1, semester: 1 });

        res.json({
            success: true,
            count: feePayments.length,
            feePayments
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get current student's fee details
// @route   GET /api/fee/my-fees
// @access  Private (Student)
const getMyFees = async (req, res) => {
    try {
        const { academicYear, semester } = req.query;

        // Get student's academic details
        const student = await User.findById(req.user._id)
            .populate('department', 'name')
            .populate('course', 'name')
            .populate('degree', 'name')
            .populate({
                path: 'course',
                populate: {
                    path: 'degreeType'
                }
            });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        console.log('Student academic profile:', {
            studentId: student._id,
            degree: student.degree,
            degreeType: student.course?.degreeType,
            department: student.department,
            course: student.course,
            year: student.year,
            semester: student.semester
        });

        // Get ALL fee payments for this student
        const filter = { student: req.user._id };
        if (academicYear) filter.academicYear = academicYear;
        if (semester) {
            const semStr = semester.toString().replace('Semester ', '');
            filter.semester = { $in: [semester, `Semester ${semester}`, semStr] };
        }

        console.log('Fetching all fee payments for student:', req.user._id);

        const feePayments = await FeePayment.find(filter)
            .populate('feeStructure', 'name dueDate feeComponents lateFee lateFeeType degreeType department course year semester')
            .populate('student', 'name email')
            .sort({ academicYear: -1, semester: 1 });

        console.log('Fee payments found:', feePayments.length);

        res.json({
            success: true,
            count: feePayments.length,
            feePayments,
            studentInfo: {
                degreeType: student.course?.degreeType?.name || student.degree?.name || 'N/A',
                department: student.department?.name,
                course: student.course?.name,
                year: student.year,
                semester: student.semester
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

// @desc    Process fee payment
// @route   POST /api/fee/payment
// @access  Private (Admin/Finance)
const processPayment = async (req, res) => {
    try {
        const {
            studentId,
            feePaymentId,
            amount,
            paymentMethod,
            transactionId,
            paidBy,
            remarks
        } = req.body;

        const feePayment = await FeePayment.findById(feePaymentId);
        if (!feePayment) {
            return res.status(404).json({
                success: false,
                message: 'Fee payment record not found'
            });
        }

        // Generate receipt number
        const receiptNumber = `RCPT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        // Add payment to payments array
        feePayment.payments.push({
            amount,
            paymentMethod,
            transactionId,
            receiptNumber,
            paidBy,
            collectedBy: req.user._id,
            remarks
        });

        // Update paid amount
        feePayment.paidAmount += amount;

        // Apply late fee if overdue
        if (new Date() > feePayment.dueDate && feePayment.paymentStatus === 'overdue') {
            const feeStructure = await FeeStructure.findById(feePayment.feeStructure);
            if (feeStructure.lateFee > 0) {
                let lateFeeAmount = feeStructure.lateFee;
                if (feeStructure.lateFeeType === 'percentage') {
                    lateFeeAmount = (feePayment.totalAmount * feeStructure.lateFee) / 100;
                }
                feePayment.lateFeeApplied = lateFeeAmount;
                feePayment.totalAmount += lateFeeAmount;
            }
        }

        await feePayment.save();

        // Update student fee status
        await updateStudentFeeStatus(studentId);

        await feePayment.populate('student', 'name email');
        await feePayment.populate('payments.collectedBy', 'name');

        res.json({
            success: true,
            message: 'Payment processed successfully',
            payment: feePayment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get all fee payments (admin dashboard)
// @route   GET /api/fee/payments
// @access  Private (Admin/Finance)
const getAllFeePayments = async (req, res) => {
    try {
        const {
            department,
            course,
            year,
            semester,
            academicYear,
            paymentStatus,
            page = 1,
            limit = 20
        } = req.query;

        const filter = {};
        if (paymentStatus) filter.paymentStatus = paymentStatus;
        if (academicYear) filter.academicYear = academicYear;
        if (semester) {
            const semStr = semester.toString().replace('Semester ', '');
            filter.semester = { $in: [semester, `Semester ${semester}`, semStr] };
        }

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        let payments = await FeePayment.find(filter)
            .populate('student', 'name email')
            .populate('feeStructure', 'name department course year semester')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        // Apply additional filters if provided
        if (department || course || year) {
            payments = payments.filter(payment => {
                const structure = payment.feeStructure;
                if (department && structure.department.toString() !== department) return false;
                if (course && structure.course.toString() !== course) return false;
                if (year && structure.year !== parseInt(year)) return false;
                return true;
            });
        }

        const total = await FeePayment.countDocuments(filter);

        res.json({
            success: true,
            count: payments.length,
            total,
            page: pageNum,
            limit: limitNum,
            pages: Math.ceil(total / limitNum),
            payments
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Assign fee to a single student manually
// @route   POST /api/fee/assign-fee
// @access  Private (Admin/System)
const assignFeeToStudent = async (req, res) => {
    try {
        const { studentId, feeStructureId, academicYear, semester } = req.body;

        if (!studentId || !feeStructureId) {
            return res.status(400).json({
                success: false,
                message: 'Student ID and Fee Structure ID are required'
            });
        }

        const student = await User.findById(studentId);
        if (!student || student.role !== 'Student') {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const feeStructure = await FeeStructure.findById(feeStructureId);
        if (!feeStructure) {
            return res.status(404).json({
                success: false,
                message: 'Fee Structure not found'
            });
        }

        const payAcademicYear = academicYear || feeStructure.academicYear;
        const paySemester = semester || feeStructure.semester;

        // Check if payment already exists
        const existingPayment = await FeePayment.findOne({
            student: studentId,
            feeStructure: feeStructureId,
            academicYear: payAcademicYear,
            semester: paySemester
        });

        if (existingPayment) {
            return res.status(400).json({
                success: false,
                message: 'Fee is already assigned to this student for the given academic year and semester'
            });
        }

        const newPayment = await FeePayment.create({
            student: studentId,
            feeStructure: feeStructureId,
            academicYear: payAcademicYear,
            semester: paySemester,
            totalAmount: feeStructure.totalAmount,
            dueDate: feeStructure.dueDate,
            balanceAmount: feeStructure.totalAmount
        });

        res.status(201).json({
            success: true,
            message: 'Fee assigned to student successfully',
            payment: newPayment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update student fee status
// @route   PUT /api/fee/update-status/:studentId
// @access  Private (Admin/System)
const updateStudentFeeStatus = async (studentId) => {
    try {
        // Get current academic year (you might want to make this configurable)
        const currentAcademicYear = new Date().getFullYear() + '-' + (new Date().getFullYear() + 1);
        const currentSemester = new Date().getMonth() < 6 ? '1' : '2';

        const feePayments = await FeePayment.find({
            student: studentId,
            academicYear: currentAcademicYear,
            semester: currentSemester
        });

        let hasOverdue = false;
        let hasUnpaid = false;

        for (const payment of feePayments) {
            if (payment.paymentStatus === 'overdue') {
                hasOverdue = true;
            }
            if (payment.paymentStatus === 'unpaid' || payment.paymentStatus === 'overdue') {
                hasUnpaid = true;
            }
        }

        const student = await User.findById(studentId);
        if (student) {
            if (hasOverdue) {
                student.feeStatus = 'overdue';
                student.servicesRestricted = true;
                student.restrictionReason = 'Fee payment overdue';
            } else if (hasUnpaid) {
                student.feeStatus = 'unpaid';
                student.servicesRestricted = false;
                student.restrictionReason = '';
            } else {
                student.feeStatus = 'paid';
                student.servicesRestricted = false;
                student.restrictionReason = '';
            }
            await student.save();
        }
    } catch (error) {
        console.error('Error updating student fee status:', error);
    }
};

// @desc    Get fee statistics
// @route   GET /api/fee/statistics
// @access  Private (Admin/Finance)
const getFeeStatistics = async (req, res) => {
    try {
        const { academicYear, semester } = req.query;

        const filter = {};
        if (academicYear) filter.academicYear = academicYear;
        if (semester) {
            const semStr = semester.toString().replace('Semester ', '');
            filter.semester = { $in: [semester, `Semester ${semester}`, semStr] };
        }

        // Global Stats
        const globalStatsResults = await FeePayment.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: '$paymentStatus',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$totalAmount' },
                    paidAmount: { $sum: '$paidAmount' },
                    balanceAmount: { $sum: '$balanceAmount' }
                }
            }
        ]);

        const totalStudents = await User.countDocuments({ role: 'Student', status: 'Active' });
        const studentsWithFees = await FeePayment.distinct('student', filter);
        const studentsWithoutFees = totalStudents - studentsWithFees.length;

        // Department-wise Stats
        const deptStats = await FeePayment.aggregate([
            { $match: filter },
            {
                $lookup: {
                    from: 'feestructures',
                    localField: 'feeStructure',
                    foreignField: '_id',
                    as: 'structure'
                }
            },
            { $unwind: '$structure' },
            {
                $lookup: {
                    from: 'departments',
                    localField: 'structure.department',
                    foreignField: '_id',
                    as: 'dept'
                }
            },
            { $unwind: '$dept' },
            {
                $group: {
                    _id: { deptId: '$dept._id', deptName: '$dept.name', status: '$paymentStatus' },
                    count: { $sum: 1 },
                    paidAmount: { $sum: '$paidAmount' },
                    balanceAmount: { $sum: '$balanceAmount' }
                }
            },
            {
                $group: {
                    _id: { deptId: '$_id.deptId', deptName: '$_id.deptName' },
                    stats: {
                        $push: {
                            status: '$_id.status',
                            count: '$count',
                            paidAmount: '$paidAmount',
                            balanceAmount: '$balanceAmount'
                        }
                    },
                    totalPaid: { $sum: '$paidAmount' },
                    totalPending: { $sum: '$balanceAmount' }
                }
            }
        ]);

        // Year-wise Stats
        const yearStats = await FeePayment.aggregate([
            { $match: filter },
            {
                $lookup: {
                    from: 'feestructures',
                    localField: 'feeStructure',
                    foreignField: '_id',
                    as: 'structure'
                }
            },
            { $unwind: '$structure' },
            {
                $group: {
                    _id: { year: '$structure.year', status: '$paymentStatus' },
                    count: { $sum: 1 },
                    paidAmount: { $sum: '$paidAmount' },
                    balanceAmount: { $sum: '$balanceAmount' }
                }
            },
            {
                $group: {
                    _id: '$_id.year',
                    stats: {
                        $push: {
                            status: '$_id.status',
                            count: '$count',
                            paidAmount: '$paidAmount',
                            balanceAmount: '$balanceAmount'
                        }
                    },
                    totalPaid: { $sum: '$paidAmount' },
                    totalPending: { $sum: '$balanceAmount' }
                }
            },
            { $sort: { '_id': 1 } }
        ]);

        res.json({
            success: true,
            statistics: {
                paymentStats: globalStatsResults,
                totalStudents,
                studentsWithFees: studentsWithFees.length,
                studentsWithoutFees,
                totalRevenue: globalStatsResults.reduce((sum, stat) => sum + stat.paidAmount, 0),
                totalPending: globalStatsResults.reduce((sum, stat) => sum + stat.balanceAmount, 0),
                departmentStats: deptStats,
                yearStats: yearStats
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

module.exports = {
    getStudentFeeDetails,
    getMyFees,
    processPayment,
    getAllFeePayments,
    updateStudentFeeStatus,
    getFeeStatistics,
    assignFeeToStudent
};
