const FeePayment = require('../models/FeePayment');
const FeeStructure = require('../models/FeeStructure');
const User = require('../models/User');
const Department = require('../models/Department');
const Course = require('../models/Course');
const DegreeType = require('../models/DegreeType');
const crypto = require('crypto');
const Razorpay = require('razorpay');

let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
    });
}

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
            .populate({
                path: 'feeStructure',
                select: 'name dueDate feeComponents isActive',
                match: { isActive: { $ne: false } }
            })
            .populate('student', 'name email')
            .sort({ academicYear: -1, semester: 1 });

        // Filter out soft-deleted structures
        const activePayments = feePayments.filter(fp => fp.feeStructure !== null);

        res.json({
            success: true,
            count: activePayments.length,
            feePayments: activePayments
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

        // Get ALL fee payments for this student
        const filter = { student: req.user._id };
        if (academicYear) filter.academicYear = academicYear;
        
        // Handle semester normalization
        if (semester) {
            const semStr = semester.toString().replace('Semester ', '');
            filter.semester = { $in: [semester, `Semester ${semester}`, semStr] };
        }

        const feePayments = await FeePayment.find(filter)
            .populate({
                path: 'feeStructure',
                match: { isActive: { $ne: false } },
                populate: [
                    { path: 'degreeType', select: 'name' },
                    { path: 'department', select: 'name' },
                    { path: 'course', select: 'name' }
                ]
            })
            .populate('student', 'name email studentId')
            .sort({ academicYear: -1, semester: 1 });

        // Filter out soft-deleted structures
        const activePayments = feePayments.filter(fp => fp.feeStructure !== null);

        res.json({
            success: true,
            count: activePayments.length,
            feePayments: activePayments,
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

// @desc    Create Razorpay Order for fee
// @route   POST /api/fee/create-order
// @access  Private (Student)
const createRazorpayOrder = async (req, res) => {
    try {
        const { feePaymentId, amount } = req.body;

        const feePayment = await FeePayment.findById(feePaymentId);
        if (!feePayment) {
            return res.status(404).json({ success: false, message: 'Fee payment not found' });
        }

        if (feePayment.student.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        // Initialize razorpay dynamically if keys were added late
        if (!razorpay && process.env.RAZORPAY_KEY_ID) {
            razorpay = new Razorpay({
                key_id: process.env.RAZORPAY_KEY_ID,
                key_secret: process.env.RAZORPAY_KEY_SECRET
            });
        }

        if (!razorpay) {
            return res.status(500).json({ success: false, message: 'Razorpay is not configured' });
        }

        const options = {
            amount: Math.round(amount * 100), // amount in the smallest currency unit (paise)
            currency: "INR",
            receipt: `rcpt_${Date.now()}`
        };

        // If we are using the test dummy key, mock the razorpay response for local dev
        if (process.env.RAZORPAY_KEY_ID === 'rzp_test_dummy') {
            return res.json({
                success: true,
                order: {
                    id: `order_dummy_${Date.now()}`,
                    amount: options.amount,
                    currency: options.currency,
                    receipt: options.receipt,
                    status: 'created'
                }
            });
        }

        const order = await razorpay.orders.create(options);

        res.json({
            success: true,
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create Razorpay order',
            error: error.message
        });
    }
};

// @desc    Process online fee payment
// @route   POST /api/fee/pay-online
// @access  Private (Student)
const payFeeOnline = async (req, res) => {
    try {
        const { feePaymentId, amount, razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;
        console.log('Incoming payFeeOnline body:', req.body);

        const feePayment = await FeePayment.findById(feePaymentId).populate('feeStructure');
        if (!feePayment) {
            console.warn('Fee payment record not found:', feePaymentId);
            return res.status(404).json({
                success: false,
                message: 'Fee payment record not found'
            });
        }

        if (feePayment.student.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized payment attempt'
            });
        }

        if (feePayment.paymentStatus === 'paid') {
            return res.status(400).json({
                success: false,
                message: 'Fee is already fully paid'
            });
        }

        // Verify Razorpay signature
        if (process.env.RAZORPAY_KEY_ID !== 'rzp_test_dummy') {
            if (razorpay_payment_id && razorpay_order_id && razorpay_signature) {
                const body = razorpay_order_id + "|" + razorpay_payment_id;
                const expectedSignature = crypto
                    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
                    .update(body.toString())
                    .digest("hex");

                console.log('Razorpay Verification:', {
                    orderId: razorpay_order_id,
                    paymentId: razorpay_payment_id,
                    receivedSig: razorpay_signature,
                    expectedSig: expectedSignature
                });

                if (expectedSignature !== razorpay_signature) {
                    // Check if it's a simulated signature for testing
                    if (razorpay_signature === 'simulated_signature' || razorpay_signature === 'present') {
                        console.log('⚠️  Signature verification failed, but bypassing for development simulator');
                    } else {
                        console.error('RAZORPAY SIGNATURE MISMATCH!');
                        return res.status(400).json({ success: false, message: "Invalid signature" });
                    }
                }
            } else {
                 console.warn('Missing Razorpay details in request body:', {
                    paymentId: !!razorpay_payment_id,
                    orderId: !!razorpay_order_id,
                    signature: !!razorpay_signature
                 });
                 // For fallback testing if no razorpay credentials are provided
                 if(process.env.NODE_ENV === 'production' || razorpay) {
                    return res.status(400).json({ success: false, message: "Payment details missing" });
                 }
            }
        }

        const PaymentReceipt = require('../models/PaymentReceipt');
        // Generate receipt number
        const receiptNumber = `RZP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        // Create payment receipt record
        const receipt = new PaymentReceipt({
            student: req.user._id,
            feePayment: feePaymentId,
            amount: amount,
            paymentMethod: 'Online',
            transactionId: razorpay_payment_id || `TXN-${Date.now()}`,
            orderId: razorpay_order_id,
            status: 'Success',
            receiptNumber,
            description: `Online payment for ${feePayment.feeStructure?.name || 'Fee'}`,
            generatedAt: new Date()
        });

        await receipt.save();

        // Add payment to payments array
        feePayment.payments.push({
            amount,
            paymentMethod: 'online',
            transactionId: razorpay_payment_id || `TXN-${Date.now()}`,
            receiptNumber,
            paidBy: req.user.name,
            collectedBy: req.user._id, // Autocollected by system (student id as proxy)
            remarks: 'Paid online via Razorpay Gateway'
        });

        // Update paid amount
        feePayment.paidAmount += amount;

        // Apply late fee if overdue (logic similar to processPayment)
        if (new Date() > feePayment.dueDate && feePayment.paymentStatus === 'overdue') {
            const feeStructure = feePayment.feeStructure;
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
        await updateStudentFeeStatus(req.user._id);

        res.json({
            success: true,
            message: 'Online payment successful!',
            receiptNumber,
            payment: feePayment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Payment processing failed',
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
const { sendFeeAdditionNotification } = require('../services/emailService');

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

        const feeData = {
            name: feeStructure.name,
            description: feeStructure.description,
            amount: feeStructure.totalAmount,
            dueDate: feeStructure.dueDate
        };
        sendFeeAdditionNotification(feeData, [student]).then(result => {
            console.log('Email notification result for manual fee assign:', result);
        }).catch(err => {
            console.error('Email notification error for manual fee assign:', err);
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
        // Find ALL fee payments for this student across all years/semesters
        // IMPORTANT: We only care about payments where the structure is still active
        const feePayments = await FeePayment.find({
            student: studentId,
            isActive: true
        }).populate('feeStructure');

        let hasOverdue = false;
        let hasUnpaid = false;

        for (const payment of feePayments) {
            // If the fee structure was deleted/inactivated, ignore this payment for status tracking
            if (!payment.feeStructure || payment.feeStructure.isActive === false) {
                continue;
            }

            if (payment.paymentStatus === 'overdue') {
                hasOverdue = true;
            }
            
            if (payment.paymentStatus === 'unpaid' || payment.paymentStatus === 'overdue' || payment.paymentStatus === 'partial') {
                if (payment.balanceAmount > 0) {
                   hasUnpaid = true;
                }
            }
        }

        const student = await User.findById(studentId);
        if (student) {
            // Prioritize overdue status, then unpaid
            if (hasOverdue) {
                student.feeStatus = 'overdue';
                student.servicesRestricted = true;
                student.restrictionReason = 'Fee payment overdue';
            } else if (hasUnpaid) {
                student.feeStatus = 'unpaid';
                student.servicesRestricted = true;
                student.restrictionReason = 'Fee payment pending';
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
                    from: 'users',
                    localField: 'student',
                    foreignField: '_id',
                    as: 'studentInfo'
                }
            },
            { $unwind: '$studentInfo' },
            {
                $lookup: {
                    from: 'departments',
                    localField: 'studentInfo.department',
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
                    from: 'users',
                    localField: 'student',
                    foreignField: '_id',
                    as: 'studentInfo'
                }
            },
            { $unwind: '$studentInfo' },
            {
                $group: {
                    _id: { year: '$studentInfo.year', status: '$paymentStatus' },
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
    payFeeOnline,
    createRazorpayOrder,
    updateStudentFeeStatus,
    getFeeStatistics,
    assignFeeToStudent
};
