const FeeStructure = require('../models/FeeStructure');
const FeePayment = require('../models/FeePayment');
const User = require('../models/User');
const mongoose = require('mongoose');


const createFeeStructure = async (req, res) => {
    try {
        const {
            name,
            description,
            degreeType,
            department,
            course,
            year,
            semester,
            feeComponents,
            dueDate,
            lateFee,
            lateFeeType,
            academicYear
        } = req.body;

        // Validate and convert ObjectIds
        if (!mongoose.Types.ObjectId.isValid(degreeType)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid degree type ID format'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(department)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid department ID format'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(course)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid course ID format'
            });
        }

        // Convert to ObjectIds
        const degreeTypeObjectId = new mongoose.Types.ObjectId(degreeType);
        const departmentObjectId = new mongoose.Types.ObjectId(department);
        const courseObjectId = new mongoose.Types.ObjectId(course);

        // Calculate total amount from fee components
        const calculatedTotalAmount = feeComponents.reduce((total, component) => total + component.amount, 0);

        // Check if fee structure already exists for this combination
        const existingStructure = await FeeStructure.findOne({
            degreeType: degreeTypeObjectId,
            department: departmentObjectId,
            course: courseObjectId,
            year,
            semester,
            academicYear,
            isActive: true
        });

        if (existingStructure) {
            return res.status(400).json({
                success: false,
                message: 'Fee structure already exists for this department, course, year, semester, and academic year'
            });
        }

        const feeStructure = await FeeStructure.create({
            name,
            description,
            degreeType: degreeTypeObjectId,
            department: departmentObjectId,
            course: courseObjectId,
            year,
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
        const students = await User.find({
            role: 'Student',
            degree: feeStructure.degreeType?._id || feeStructure.degreeType,
            department: feeStructure.department?._id || feeStructure.department,
            course: feeStructure.course?._id || feeStructure.course,
            year: { $in: [Number(feeStructure.year), feeStructure.year?.toString()] },
            semester: { $in: [feeStructure.semester, `Semester ${feeStructure.semester}`, feeStructure.semester?.toString().replace('Semester ', '')] },
            status: 'Active'
        });

        let generatedPayments = 0;
        for (const student of students) {
            const existingPayment = await FeePayment.findOne({
                student: student._id,
                feeStructure: feeStructure._id,
                academicYear: feeStructure.academicYear,
                semester: feeStructure.semester
            });

            if (!existingPayment) {
                await FeePayment.create({
                    student: student._id,
                    feeStructure: feeStructure._id,
                    academicYear: feeStructure.academicYear,
                    semester: feeStructure.semester,
                    totalAmount: feeStructure.totalAmount,
                    dueDate: feeStructure.dueDate,
                    balanceAmount: feeStructure.totalAmount
                });
                generatedPayments++;
            }
        }

        res.status(201).json({
            success: true,
            message: `Fee structure created and auto-assigned to ${generatedPayments} students`,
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
        if (department) filter.department = department;
        if (course) filter.course = course;
        if (year) filter.year = parseInt(year);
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

// @desc    Generate fee payments for students
// @route   POST /api/fee/generate-payments
// @access  Private (Admin/HOD)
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

        const students = await User.find({
            role: 'Student',
            degree: feeStructure.degreeType?._id || feeStructure.degreeType,
            department: feeStructure.department?._id || feeStructure.department,
            course: feeStructure.course?._id || feeStructure.course,
            year: { $in: [Number(feeStructure.year), feeStructure.year?.toString()] },
            semester: { $in: [feeStructure.semester, `Semester ${feeStructure.semester}`, feeStructure.semester?.toString().replace('Semester ', '')] },
            status: 'Active'
        }).populate('degree course department');

        console.log(`Found ${students.length} matching students for fee generation`);

        let generatedPayments = 0;
        let skippedPayments = 0;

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
            generatedPayments++;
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

module.exports = {
    createFeeStructure,
    getFeeStructures,
    updateFeeStructure,
    deleteFeeStructure,
    generateFeePayments
};
