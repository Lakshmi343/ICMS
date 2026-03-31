const Exam = require('../models/Exam');
const User = require('../models/User');
const Department = require('../models/Department');
const Course = require('../models/Course');

// @desc    Create new exam
// @route   POST /api/exams
// @access  Private/Admin/Teacher/HOD/Principal
const createExam = async (req, res) => {
    try {
        const {
            title,
            description,
            examType,
            department,
            course,
            semester,
            year,
            examDate,
            startTime,
            endTime,
            duration,
            venue,
            maxMarks,
            passingMarks,
            instructions
        } = req.body;

        // Validate required fields
        if (!title || !examType || !department || !course || !semester || !year || !examDate || !startTime || !endTime || !venue || !maxMarks || !passingMarks) {
            return res.status(400).json({
                success: false,
                message: 'All required fields must be provided'
            });
        }

        // Validate semester and year ranges
        const semNum = parseInt(semester?.toString().replace('Semester ', ''));
        if (isNaN(semNum) || semNum < 1 || semNum > 10) {
            return res.status(400).json({
                success: false,
                message: 'Semester must be between 1 and 10'
            });
        }

        if (year < 1 || year > 4) {
            return res.status(400).json({
                success: false,
                message: 'Year must be between 1 and 4'
            });
        }

        // Check if department and course exist
        const departmentExists = await Department.findById(department);
        if (!departmentExists) {
            return res.status(400).json({
                success: false,
                message: 'Department not found'
            });
        }

        const courseExists = await Course.findById(course);
        if (!courseExists) {
            return res.status(400).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Create exam
        const exam = new Exam({
            title,
            description,
            examType,
            department,
            course,
            semester,
            year,
            examDate: new Date(examDate),
            startTime,
            endTime,
            duration,
            venue,
            maxMarks,
            passingMarks,
            instructions,
            createdBy: req.user._id
        });

        await exam.save();

        // Populate references for response
        await exam.populate([
            { path: 'department', select: 'name code' },
            { path: 'course', select: 'name code' },
            { path: 'createdBy', select: 'name email' }
        ]);

        res.status(201).json({
            success: true,
            message: 'Exam created successfully',
            data: exam
        });

    } catch (error) {
        console.error('Error creating exam:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get all exams with filters
// @route   GET /api/exams
// @access  Private/Admin/Teacher/HOD/Principal/Student
const getExams = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            department,
            course,
            semester,
            year,
            examType,
            startDate,
            endDate,
            isActive
        } = req.query;

        // Build filter
        const filter = {};

        let deptId = department;
        let courseId = course;

        // If user is Teacher/HOD, override with their assigned department/course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            deptId = typeof req.user.department === 'object' ? req.user.department?._id : req.user.department;
            courseId = typeof req.user.course === 'object' ? req.user.course?._id : req.user.course;
        }

        if (deptId) filter.department = deptId;
        if (courseId) filter.course = courseId;
        if (semester) {
            const semStr = semester.toString().replace('Semester ', '');
            filter.semester = { $in: [parseInt(semStr), semStr, `Semester ${semStr}`] };
        }
        if (year) filter.year = parseInt(year);
        if (examType) filter.examType = examType;
        if (isActive !== undefined) filter.isActive = isActive === 'true';

        // Date range filter
        if (startDate || endDate) {
            filter.examDate = {};
            if (startDate) filter.examDate.$gte = new Date(startDate);
            if (endDate) filter.examDate.$lte = new Date(endDate);
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Execute query
        const exams = await Exam.find(filter)
            .populate([
                { path: 'department', select: 'name code' },
                { path: 'course', select: 'name code' },
                { path: 'createdBy', select: 'name email' }
            ])
            .sort({ examDate: -1, createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        // Get total count
        const total = await Exam.countDocuments(filter);

        res.json({
            success: true,
            data: exams,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });

    } catch (error) {
        console.error('Error fetching exams:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get exam by ID
// @route   GET /api/exams/:id
// @access  Private/Admin/Teacher/HOD/Principal/Student
const getExamById = async (req, res) => {
    try {
        const exam = await Exam.findById(req.params.id)
            .populate([
                { path: 'department', select: 'name code' },
                { path: 'course', select: 'name code' },
                { path: 'createdBy', select: 'name email' },
                { path: 'results.student', select: 'name email rollNumber' }
            ]);

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            });
        }

        res.json({
            success: true,
            data: exam
        });

    } catch (error) {
        console.error('Error fetching exam:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update exam
// @route   PUT /api/exams/:id
// @access  Private/Admin/Teacher/HOD/Principal
const updateExam = async (req, res) => {
    try {
        const exam = await Exam.findById(req.params.id);

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            });
        }

        // Update fields
        const updateData = { ...req.body };
        delete updateData.results; // Don't allow updating results through this endpoint
        delete updateData.createdBy; // Don't allow changing creator

        if (updateData.examDate) {
            updateData.examDate = new Date(updateData.examDate);
        }

        if (updateData.semester) {
            const semNum = parseInt(updateData.semester.toString().replace('Semester ', ''));
            if (isNaN(semNum) || semNum < 1 || semNum > 10) {
                return res.status(400).json({
                    success: false,
                    message: 'Semester must be between 1 and 10'
                });
            }
        }

        if (updateData.year && (updateData.year < 1 || updateData.year > 4)) {
            return res.status(400).json({
                success: false,
                message: 'Year must be between 1 and 4'
            });
        }

        updateData.updatedAt = new Date();

        const updatedExam = await Exam.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate([
            { path: 'department', select: 'name code' },
            { path: 'course', select: 'name code' },
            { path: 'createdBy', select: 'name email' }
        ]);

        res.json({
            success: true,
            message: 'Exam updated successfully',
            data: updatedExam
        });

    } catch (error) {
        console.error('Error updating exam:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete exam
// @route   DELETE /api/exams/:id
// @access  Private/Admin/Teacher/HOD/Principal
const deleteExam = async (req, res) => {
    try {
        const exam = await Exam.findById(req.params.id);

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            });
        }

        await Exam.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Exam deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting exam:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get exams for students (filtered by their department/course)
// @route   GET /api/exams/student
// @access  Private/Student
const getStudentExams = async (req, res) => {
    try {
        const student = await User.findById(req.user._id)
            .populate('department')
            .populate('course'); // Fixed: Changed from 'courses' to 'course'

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        // DEBUG LOGGING
        console.log('getStudentExams called for user:', req.user._id);
        console.log('Student details:', {
            department: student.department?.name,
            course: student.course?.name,
            semester: student.semester,
            year: student.year
        });

        const { semester, year, examType } = req.query;
        console.log('Query params:', { semester, year, examType });

        // Build filter based on student's department and course
        const filter = {
            department: student.department?._id,
            isActive: true
        };

        if (student.course && student.course._id) {
            filter.course = student.course._id;
        }

        // If specific semester/year provided, use them. Otherwise default to student's current sem/year
        if (semester) {
            const semStr = semester.toString().replace('Semester ', '');
            const parsedSem = parseInt(semStr);
            if (!isNaN(parsedSem)) {
                filter.semester = parsedSem;
            }
        } else {
            // Default to student's current semester
            // Ensure we extract just the number, as Exam model requires Number
            const semStr = student.semester?.toString().replace('Semester ', '');
            const parsedSem = parseInt(semStr);
            if (!isNaN(parsedSem)) {
                filter.semester = parsedSem;
            }
        }

        if (year) {
            filter.year = parseInt(year);
        } else {
            // Default to student's current year
            filter.year = student.year;
        }

        if (examType) filter.examType = examType;

        console.log('Final Exam Filter:', JSON.stringify(filter, null, 2));

        const exams = await Exam.find(filter)
            .populate([
                { path: 'department', select: 'name code' },
                { path: 'course', select: 'name code' }
            ])
            .sort({ examDate: 1, startTime: 1 });

        res.json({
            success: true,
            data: exams
        });

    } catch (error) {
        console.error('Error fetching student exams:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Add exam results
// @route   POST /api/exams/:id/results
// @access  Private/Admin/Teacher/HOD/Principal
const addExamResults = async (req, res) => {
    try {
        const { results } = req.body;
        const examId = req.params.id;

        if (!results || !Array.isArray(results)) {
            return res.status(400).json({
                success: false,
                message: 'Results array is required'
            });
        }

        const exam = await Exam.findById(examId);
        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            });
        }

        // Validate and prepare results
        const validResults = [];
        for (const result of results) {
            if (!result.student || result.marksObtained === undefined) {
                continue;
            }

            // Validate student exists
            const student = await User.findById(result.student);
            if (!student) {
                continue;
            }

            // Calculate grade based on marks
            let grade = 'F';
            const percentage = (result.marksObtained / exam.maxMarks) * 100;

            if (percentage >= 90) grade = 'A+';
            else if (percentage >= 80) grade = 'A';
            else if (percentage >= 70) grade = 'B+';
            else if (percentage >= 60) grade = 'B';
            else if (percentage >= 50) grade = 'C+';
            else if (percentage >= 40) grade = 'C';
            else if (percentage >= 35) grade = 'D';

            validResults.push({
                student: result.student,
                marksObtained: result.marksObtained,
                grade,
                status: result.status || 'Present',
                remarks: result.remarks || ''
            });
        }

        // Update exam with results
        exam.results = validResults;
        exam.updatedAt = new Date();
        await exam.save();

        await exam.populate([
            { path: 'results.student', select: 'name email rollNumber' }
        ]);

        res.json({
            success: true,
            message: 'Results added successfully',
            data: exam
        });

    } catch (error) {
        console.error('Error adding results:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get exam statistics
// @route   GET /api/exams/stats
// @access  Private/Admin/Teacher/HOD/Principal
const getExamStats = async (req, res) => {
    try {
        const { department, semester, year } = req.query;

        const filter = {};
        if (department) filter.department = department;
        if (semester) filter.semester = parseInt(semester);
        if (year) filter.year = parseInt(year);

        const stats = await Exam.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: '$examType',
                    count: { $sum: 1 },
                    totalStudents: { $sum: { $size: '$results' } }
                }
            }
        ]);

        const totalExams = await Exam.countDocuments(filter);

        res.json({
            success: true,
            data: {
                totalExams,
                examStats: stats
            }
        });

    } catch (error) {
        console.error('Error fetching exam stats:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get student's exam marks from exam results
// @route   GET /api/marks/student/:studentId/exam-marks
// @access  Private
const getStudentExamMarks = async (req, res) => {
    try {
        const studentId = req.params.studentId || req.user._id;
        
        // Find all exams where the student has results
        const exams = await Exam.find({
            'results.student': studentId,
            isActive: true
        })
        .populate('department', 'name')
        .populate('course', 'name')
        .populate('results.student', 'name email')
        .sort({ examDate: -1 });

        // Transform the data to match the expected format for StudentInternalMarks component
        const marksData = [];
        
        exams.forEach(exam => {
            const studentResult = exam.results.find(r => r.student._id.toString() === studentId);
            
            if (studentResult && studentResult.marksObtained !== undefined) {
                marksData.push({
                    _id: exam._id,
                    subject: exam.title, // Use exam title as subject
                    examType: exam.examType,
                    semester: exam.semester.toString(),
                    department: exam.department,
                    marksObtained: studentResult.marksObtained,
                    maxMarks: exam.maxMarks,
                    date: exam.examDate,
                    teacher: exam.createdBy,
                    grade: studentResult.grade,
                    status: studentResult.status,
                    remarks: studentResult.remarks
                });
            }
        });

        res.json({ success: true, data: marksData });
    } catch (error) {
        console.error('Error fetching student exam marks:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

module.exports = {
    createExam,
    getExams,
    getExamById,
    updateExam,
    deleteExam,
    getStudentExams,
    addExamResults,
    getExamStats,
    getStudentExamMarks
};
