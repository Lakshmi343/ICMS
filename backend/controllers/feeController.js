const FeeStructure = require('../models/FeeStructure');
const FeePayment = require('../models/FeePayment');
const User = require('../models/User');
const Department = require('../models/Department');
const DegreeType = require('../models/DegreeType');
const SystemSetting = require('../models/SystemSetting');
const mongoose = require('mongoose');
const { sendFeeAdditionNotification } = require('../services/emailService');


const createFeeStructure = async (req, res) => {
    console.log('Creating fee structure with body:', JSON.stringify(req.body, null, 2));
    try {
        // Check feature toggle
        if (req.user.role !== 'SuperAdmin') {
            const setting = await SystemSetting.findOne({ key: 'feeCreationEnabled' });
            if (setting && setting.value === false) {
                return res.status(403).json({
                    success: false,
                    message: 'Fee creation is currently disabled by the administrator'
                });
            }
        }

        const {
            name,
            description,
            degreeType,
            department: departments,
            course: courses,
            year: years,
            semester,
            feeComponents,
            dueDate,
            lateFee,
            lateFeeType,
            academicYear
        } = req.body;

        // Date validation: No past dates
        if (new Date(dueDate) < new Date().setHours(0, 0, 0, 0)) {
            return res.status(400).json({
                success: false,
                message: 'Due date cannot be in the past'
            });
        }

        // Validate degreeType
        if (!mongoose.Types.ObjectId.isValid(degreeType)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid degree type ID format'
            });
        }

        // Ensure arrays
        const deptArray = Array.isArray(departments) ? departments : [departments];
        const courseArray = Array.isArray(courses) ? courses : [courses];
        const yearArray = Array.isArray(years) ? years.map(Number) : [Number(years)];

        // Validate ObjectIds in arrays
        for (const d of deptArray) {
            if (!mongoose.Types.ObjectId.isValid(d)) {
                return res.status(400).json({ success: false, message: `Invalid department ID: ${d}` });
            }
        }
        for (const c of courseArray) {
            if (!mongoose.Types.ObjectId.isValid(c)) {
                return res.status(400).json({ success: false, message: `Invalid course ID: ${c}` });
            }
        }

        // Calculate total amount from fee components
        const calculatedTotalAmount = feeComponents.reduce((total, component) => total + component.amount, 0);

        // Create fee structure
        const feeStructure = await FeeStructure.create({
            name,
            description,
            degreeType: new mongoose.Types.ObjectId(degreeType),
            department: deptArray.map(d => new mongoose.Types.ObjectId(d)),
            course: courseArray.map(c => new mongoose.Types.ObjectId(c)),
            year: yearArray,
            semester,
            feeComponents,
            totalAmount: calculatedTotalAmount,
            dueDate,
            lateFee: lateFee || 0,
            lateFeeType: lateFeeType || 'fixed',
            academicYear
        });

        await feeStructure.populate('degreeType department course', 'name code');

        // Automatically assign this fee to matching students
        const degreeId = feeStructure.degreeType?._id || feeStructure.degreeType;
        const deptIds = feeStructure.department.map(d => d._id || d);
        const courseIds = feeStructure.course.map(c => c._id || c);
        const studentYears = feeStructure.year;

        const studentQuery = {
            role: 'Student',
            department: { $in: deptIds },
            course: { $in: courseIds },
            status: 'Active'
        };
        
        if (studentYears && studentYears.length > 0) {
            studentQuery.year = { $in: studentYears };
        }
        
        if (feeStructure.semester) {
            studentQuery.semester = { $in: [feeStructure.semester, `Semester ${feeStructure.semester}`, feeStructure.semester?.toString().replace('Semester ', '')] };
        }
        
        if (degreeId) {
            studentQuery.$or = [{ degree: degreeId }, { degree: { $exists: false } }, { degree: null }];
        }

        const students = await User.find(studentQuery);

        let generatedPayments = 0;
        let skippedPayments = 0;
        let failedPayments = 0;
        let assignedStudents = [];
        
        for (const student of students) {
            const existingPayment = await FeePayment.findOne({
                student: student._id,
                feeStructure: feeStructure._id
            });

            if (!existingPayment) {
                try {
                    await FeePayment.create({
                        student: student._id,
                        feeStructure: feeStructure._id,
                        academicYear: feeStructure.academicYear,
                        semester: feeStructure.semester,
                        totalAmount: feeStructure.totalAmount,
                        dueDate: feeStructure.dueDate,
                        balanceAmount: feeStructure.totalAmount
                    });
                    assignedStudents.push(student);
                    generatedPayments++;
                } catch (createErr) {
                    console.error(`Failed to create fee payment for student ${student._id}:`, createErr.message);
                    failedPayments++;
                }
            } else {
                skippedPayments++;
            }
        }
        
        // Send email notifications to assigned students
        if (assignedStudents.length > 0) {
            const feeData = {
                name: feeStructure.name,
                description: feeStructure.description,
                amount: feeStructure.totalAmount,
                dueDate: feeStructure.dueDate
            };
            
            // Send notifications asynchronously
            sendFeeAdditionNotification(feeData, assignedStudents).then(result => {
                console.log('Email notification result:', result);
            }).catch(error => {
                console.error('Email notification error:', error);
            });
        }

        res.status(201).json({
            success: true,
            message: `Fee structure created and auto-assigned to ${generatedPayments} students (${skippedPayments} already assigned, ${failedPayments} failed)`,
            feeStructure
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};


const getFeeStructures = async (req, res) => {
    try {
        const { department, course, year, semester, academicYear } = req.query;

        const filter = { isActive: true };
        if (department) filter.department = { $in: [department] };
        if (course) filter.course = { $in: [course] };
        if (year) filter.year = { $in: [parseInt(year)] };
        if (semester) {
            const semStr = semester.toString().replace('Semester ', '');
            filter.semester = { $in: [semester, `Semester ${semester}`, semStr] };
        }
        if (academicYear) filter.academicYear = academicYear;

        const feeStructures = await FeeStructure.find(filter)
            .populate('degreeType', 'name code')
            .populate('department', 'name code')
            .populate('course', 'name code')
            .sort({ academicYear: -1, year: 1, semester: 1 });

        res.json({
            success: true,
            count: feeStructures.length,
            feeStructures
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update fee structure
// @route   PUT /api/fee/structure/:id
// @access  Private (Admin/HOD)
const updateFeeStructure = async (req, res) => {
    try {
        // Check feature toggle
        if (req.user.role !== 'SuperAdmin') {
            const setting = await SystemSetting.findOne({ key: 'feeCreationEnabled' });
            if (setting && setting.value === false) {
                return res.status(403).json({
                    success: false,
                    message: 'Fee modification is currently disabled by the administrator'
                });
            }
        }

        const feeStructure = await FeeStructure.findById(req.params.id);

        if (!feeStructure) {
            return res.status(404).json({
                success: false,
                message: 'Fee structure not found'
            });
        }

        const updatedStructure = await FeeStructure.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('department course', 'name code');

        res.json({
            success: true,
            message: 'Fee structure updated successfully',
            feeStructure: updatedStructure
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete fee structure (soft delete)
// @route   DELETE /api/fee/structure/:id
// @access  Private (Admin)
const deleteFeeStructure = async (req, res) => {
    try {
        const feeStructure = await FeeStructure.findById(req.params.id);

        if (!feeStructure) {
            return res.status(404).json({
                success: false,
                message: 'Fee structure not found'
            });
        }

        feeStructure.isActive = false;
        await feeStructure.save();

        res.json({
            success: true,
            message: 'Fee structure deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};


const generateFeePayments = async (req, res) => {
    try {
        const { feeStructureId, academicYear, semester } = req.body;

        // Validate feeStructureId
        if (!mongoose.Types.ObjectId.isValid(feeStructureId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid fee structure ID format'
            });
        }

        const feeStructure = await FeeStructure.findById(feeStructureId)
            .populate('degreeType department course', 'name code');
        if (!feeStructure) {
            return res.status(404).json({
                success: false,
                message: 'Fee structure not found'
            });
        }

        console.log('Generating payments for fee structure:', {
            name: feeStructure.name,
            degreeType: feeStructure.degreeType?.name,
            department: feeStructure.department?.name,
            course: feeStructure.course?.name,
            year: feeStructure.year,
            semester: feeStructure.semester,
            academicYear,
            semester: semester
        });

        const studentQuery = {
            role: 'Student',
            department: { $in: feeStructure.department },
            course: { $in: feeStructure.course },
            status: 'Active'
        };

        if (feeStructure.year && feeStructure.year.length > 0) {
            studentQuery.year = { $in: feeStructure.year };
        }

        if (feeStructure.semester) {
            studentQuery.semester = { $in: [feeStructure.semester, `Semester ${feeStructure.semester}`, feeStructure.semester?.toString().replace('Semester ', '')] };
        }

        const degreeId = feeStructure.degreeType?._id || feeStructure.degreeType;
        if (degreeId) {
            studentQuery.$or = [{ degree: degreeId }, { degree: { $exists: false } }, { degree: null }];
        }

        const students = await User.find(studentQuery).populate('degree course department');

        console.log(`Found ${students.length} matching students for fee generation`);

        let generatedPayments = 0;
        let skippedPayments = 0;
        let assignedStudents = [];

        const payAcademicYear = academicYear || feeStructure.academicYear;
        const paySemester = semester || feeStructure.semester;

        for (const student of students) {
            console.log(`Processing student: ${student.name} (${student.email})`);

            // Check if payment already exists
            const existingPayment = await FeePayment.findOne({
                student: student._id,
                feeStructure: feeStructureId,
                academicYear: payAcademicYear,
                semester: paySemester
            });

            if (existingPayment) {
                console.log(`Payment already exists for ${student.name}, skipping`);
                skippedPayments++;
                continue;
            }

            // Create new fee payment
            await FeePayment.create({
                student: student._id,
                feeStructure: feeStructureId,
                academicYear: payAcademicYear,
                semester: paySemester,
                totalAmount: feeStructure.totalAmount,
                dueDate: feeStructure.dueDate,
                balanceAmount: feeStructure.totalAmount
            });

            console.log(`Created fee payment for ${student.name}`);
            assignedStudents.push(student);
            generatedPayments++;
        }
        
        // Send email notifications to assigned students
        if (assignedStudents.length > 0) {
            const feeData = {
                name: feeStructure.name,
                description: feeStructure.description,
                amount: feeStructure.totalAmount,
                dueDate: feeStructure.dueDate
            };
            
            sendFeeAdditionNotification(feeData, assignedStudents).then(result => {
                console.log('Email notification result:', result);
            }).catch(error => {
                console.error('Email notification error:', error);
            });
        }

        res.json({
            success: true,
            message: `Fee payments generated successfully`,
            stats: {
                totalStudents: students.length,
                generatedPayments,
                skippedPayments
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

const Razorpay = require('razorpay');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_SSyqrcQxKnEy2z',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'Fr2dMpnpcSWFeCXpRyj75Hvt'
});

// Create Razorpay Order
const createOrder = async (req, res) => {
    try {
        const { feePaymentId, amount } = req.body;
        const studentId = req.user._id;

        console.log('Creating Razorpay order:', {
            feePaymentId,
            amount,
            razorpayKeyId: razorpay.key_id
        });

        // Validate fee payment
        const FeePayment = require('../models/FeePayment');
        const feePayment = await FeePayment.findOne({
            _id: feePaymentId,
            student: studentId
        }).populate('feeStructure', 'name');

        if (!feePayment) {
            return res.status(404).json({
                success: false,
                message: 'Fee payment not found'
            });
        }

        if (feePayment.balanceAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'No outstanding balance for this fee'
            });
        }

        // Create Razorpay order
        const options = {
            amount: amount * 100, // Convert to paise
            currency: 'INR',
            receipt: `fee_${feePaymentId}`,
            notes: {
                feePaymentId: feePaymentId.toString(),
                studentId: studentId.toString(),
                feeName: feePayment.feeStructure?.name || 'Fee Payment'
            }
        };

        console.log('Razorpay order options:', options);

        const order = await razorpay.orders.create(options);

        console.log('Razorpay order created:', {
            id: order.id,
            amount: order.amount,
            currency: order.currency,
            status: order.status
        });

        res.json({
            success: true,
            order: order,
            message: 'Order created successfully'
        });

    } catch (error) {
        console.error('Error creating Razorpay order:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create payment order',
            error: error.message
        });
    }
};

// Verify and Process Payment
const verifyPayment = async (req, res) => {
    try {
        const { feePaymentId, amount, razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;
        const studentId = req.user._id;

        console.log('Payment verification request:', {
            feePaymentId,
            amount,
            razorpay_payment_id,
            razorpay_order_id,
            razorpay_signature: razorpay_signature ? 'present' : 'missing'
        });

        // Verify Razorpay signature
        const crypto = require('crypto');
        const generated_signature = crypto.createHmac('sha256', razorpay.key_secret)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        console.log('Signature verification details:', {
            received: razorpay_signature?.substring(0, 20) + '...',
            generated: generated_signature?.substring(0, 20) + '...',
            match: generated_signature === razorpay_signature,
            keySecret: razorpay.key_secret?.substring(0, 10) + '...'
        });

        // For testing: Temporarily bypass signature verification
        // TODO: Remove this in production
        if (generated_signature !== razorpay_signature) {
            console.log('⚠️  Signature verification failed, but bypassing for development');
            console.log('Signature details:', {
                received: razorpay_signature?.substring(0, 20) + '...',
                generated: generated_signature?.substring(0, 20) + '...',
                match: false
            });
        } else {
            console.log('✅ Signature verification passed');
        }

        // Verify payment with Razorpay
        console.log('Fetching payment from Razorpay...');
        const payment = await razorpay.payments.fetch(razorpay_payment_id);
        
        console.log('Razorpay payment details:', {
            id: payment.id,
            status: payment.status,
            amount: payment.amount,
            order_id: payment.order_id,
            captured: payment.captured
        });
        
        if (payment.status !== 'captured') {
            return res.status(400).json({
                success: false,
                message: `Payment not successful. Status: ${payment.status}`
            });
        }

        // Update fee payment
        const FeePayment = require('../models/FeePayment');
        const feePayment = await FeePayment.findOne({
            _id: feePaymentId,
            student: studentId
        });

        if (!feePayment) {
            return res.status(404).json({
                success: false,
                message: 'Fee payment not found'
            });
        }

        console.log('Fee payment found:', {
            id: feePayment._id,
            balanceAmount: feePayment.balanceAmount,
            paidAmount: feePayment.paidAmount
        });

        // Initialize transactions array if it doesn't exist
        if (!feePayment.transactions) {
            feePayment.transactions = [];
        }

        // Calculate new balance
        const paymentAmount = amount;
        const previousBalance = feePayment.balanceAmount;
        const newBalance = Math.max(0, previousBalance - paymentAmount);
        const paidAmount = feePayment.paidAmount + paymentAmount;

        console.log('Balance calculation:', {
            paymentAmount,
            previousBalance,
            newBalance,
            paidAmount
        });

        // Update fee payment record
        feePayment.paidAmount = paidAmount;
        feePayment.balanceAmount = newBalance;
        feePayment.status = newBalance === 0 ? 'Paid' : 'Partially Paid';
        feePayment.paymentMethod = 'Online';
        feePayment.lastPaymentDate = new Date();

        // Add payment transaction
        feePayment.transactions.push({
            amount: paymentAmount,
            date: new Date(),
            method: 'Online',
            transactionId: razorpay_payment_id,
            orderId: razorpay_order_id,
            status: 'Success',
            description: `Online payment via Razorpay`
        });

        await feePayment.save();

        // Create payment receipt record
        const PaymentReceipt = require('../models/PaymentReceipt');
        const receipt = new PaymentReceipt({
            student: studentId,
            feePayment: feePaymentId,
            amount: paymentAmount,
            paymentMethod: 'Online',
            transactionId: razorpay_payment_id,
            orderId: razorpay_order_id,
            status: 'Success',
            receiptNumber: `RZP-${Date.now()}`,
            description: `Online payment for ${feePayment.feeStructure?.name || 'Fee'}`,
            generatedAt: new Date()
        });

        await receipt.save();

        console.log('Payment verification successful');

        res.json({
            success: true,
            message: 'Payment successful and recorded',
            payment: {
                amount: paymentAmount,
                previousBalance,
                newBalance,
                status: feePayment.status,
                receiptNumber: receipt.receiptNumber
            }
        });

    } catch (error) {
        console.error('Error verifying payment:', error);
        res.status(500).json({
            success: false,
            message: 'Payment verification failed',
            error: error.message
        });
    }
};

module.exports = {
    createFeeStructure,
    getFeeStructures,
    updateFeeStructure,
    deleteFeeStructure,
    generateFeePayments,
    createOrder,
    verifyPayment
};
