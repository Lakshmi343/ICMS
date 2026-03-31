const Assignment = require('../models/Assignment');
const Attendance = require('../models/Attendance');
const TeacherNotification = require('../models/TeacherNotification');
const Exam = require('../models/Exam');
const User = require('../models/User');
const Department = require('../models/Department');
const Course = require('../models/Course');

// ===================== ASSIGNMENT CONTROLLERS =====================

const createAssignment = async (req, res) => {
    try {
        const { title, description, subject, year, semester, dueDate, maxMarks, targetStudents } = req.body;
        let department = req.body.department;
        let course = req.body.course;

        // If user is Teacher/HOD, override with their assigned department/course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            department = req.user.department?._id || req.user.department;
            course = req.user.course?._id || req.user.course;
        }

        if (!title || !subject || !department || !course || !year || !semester || !dueDate || !maxMarks) {
            return res.status(400).json({ success: false, message: 'All required fields must be provided' });
        }

        // Get students in this class or target individuals
        const studentFilter = {
            role: 'Student',
            department,
            course,
            year: parseInt(year),
            semester: semester.toString(),
            status: 'Active'
        };

        if (targetStudents && targetStudents.length > 0) {
            studentFilter._id = { $in: targetStudents };
        }

        const students = await User.find(studentFilter).select('_id');

        const submissions = students.map(s => ({
            student: s._id,
            status: 'Pending'
        }));

        const assignment = new Assignment({
            title,
            description,
            subject,
            department,
            course,
            year: parseInt(year),
            semester: semester.toString(),
            dueDate: new Date(dueDate),
            maxMarks: parseInt(maxMarks),
            createdBy: req.user._id,
            targetStudents: targetStudents || [],
            submissions
        });

        await assignment.save();
        await assignment.populate([
            { path: 'department', select: 'name code' },
            { path: 'course', select: 'name code' },
            { path: 'submissions.student', select: 'name email' }
        ]);

        res.status(201).json({ success: true, message: 'Assignment created successfully', data: assignment });
    } catch (error) {
        console.error('Create assignment error:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get all assignments created by teacher
// @route   GET /api/teacher/assignments
const getTeacherAssignments = async (req, res) => {
    try {
        let { department, course, year, semester } = req.query;

        // If user is Teacher/HOD, override with their assigned department/course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            department = req.user.department?._id || req.user.department;
            course = req.user.course?._id || req.user.course;
        }

        const filter = { createdBy: req.user._id };

        if (department) filter.department = department;
        if (course) filter.course = course;
        if (year) filter.year = parseInt(year);
        if (semester) filter.semester = semester;

        const assignments = await Assignment.find(filter)
            .populate('department', 'name code')
            .populate('course', 'name code')
            .populate('submissions.student', 'name email')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: assignments });
    } catch (error) {
        console.error('Get assignments error:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get single assignment with submissions
// @route   GET /api/teacher/assignments/:id
const getAssignmentById = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id)
            .populate('department', 'name code')
            .populate('course', 'name code')
            .populate('createdBy', 'name email')
            .populate('submissions.student', 'name email year semester');

        if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });

        res.json({ success: true, data: assignment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Update assignment
// @route   PUT /api/teacher/assignments/:id
const updateAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findOne({ _id: req.params.id, createdBy: req.user._id });
        if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });

        const { title, description, subject, dueDate, maxMarks, isActive } = req.body;
        if (title) assignment.title = title;
        if (description !== undefined) assignment.description = description;
        if (subject) assignment.subject = subject;
        if (dueDate) assignment.dueDate = new Date(dueDate);
        if (maxMarks) assignment.maxMarks = parseInt(maxMarks);
        if (isActive !== undefined) assignment.isActive = isActive;

        await assignment.save();
        res.json({ success: true, message: 'Assignment updated', data: assignment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Delete assignment
// @route   DELETE /api/teacher/assignments/:id
const deleteAssignment = async (req, res) => {
    try {
        await Assignment.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
        res.json({ success: true, message: 'Assignment deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Grade a student's submission
// @route   PUT /api/teacher/assignments/:id/grade/:studentId
const gradeSubmission = async (req, res) => {
    try {
        const { marksObtained, feedback, status } = req.body;
        const assignment = await Assignment.findById(req.params.id);
        if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });

        const submission = assignment.submissions.find(
            s => s.student.toString() === req.params.studentId
        );

        if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });

        if (marksObtained !== undefined) submission.marksObtained = parseInt(marksObtained);
        if (feedback !== undefined) submission.feedback = feedback;
        if (status) submission.status = status;
        if (marksObtained !== undefined) {
            submission.status = 'Graded';
            submission.gradedAt = new Date();
        }

        await assignment.save();
        await assignment.populate('submissions.student', 'name email');

        res.json({ success: true, message: 'Submission graded', data: assignment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Teacher manually submits an assignment for a student
// @route   POST /api/teacher/assignments/:id/submit/:studentId
const teacherSubmitForStudent = async (req, res) => {
    try {
        const { note } = req.body;
        const assignment = await Assignment.findById(req.params.id);
        if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });

        const submission = assignment.submissions.find(
            s => s.student.toString() === req.params.studentId
        );

        if (!submission) {
            // Add new submission if not exists
            const isLate = new Date() > new Date(assignment.dueDate);
            assignment.submissions.push({
                student: req.params.studentId,
                status: isLate ? 'Late' : 'Submitted',
                submittedAt: new Date(),
                feedback: note || 'Manually submitted by teacher'
            });
        } else {
            const isLate = new Date() > new Date(assignment.dueDate);
            submission.status = isLate ? 'Late' : 'Submitted';
            submission.submittedAt = new Date();
            submission.feedback = note || 'Manually submitted by teacher';
        }

        await assignment.save();
        await assignment.populate('submissions.student', 'name email');

        res.json({ success: true, message: 'Assignment marked as submitted', data: assignment });
    } catch (error) {
        console.error('Teacher submit error:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// ===================== STUDENT-FACING ASSIGNMENT CONTROLLERS =====================

// @desc    Get assignments for a student (matches their class)
// @route   GET /api/teacher/student/assignments
const getStudentAssignments = async (req, res) => {
    try {
        const student = req.user;
        const filter = {
            isActive: true,
            $or: [
                {
                    department: student.department?._id || student.department,
                    course: student.course?._id || student.course,
                    year: parseInt(student.year),
                    targetStudents: { $size: 0 }
                },
                { targetStudents: student._id }
            ]
        };

        const assignments = await Assignment.find(filter)
            .populate('department', 'name')
            .populate('course', 'name code')
            .populate('createdBy', 'name email')
            .sort({ dueDate: 1 }); // soonest due first

        // Attach only the calling student's own submission
        const result = assignments.map(a => {
            const aObj = a.toObject();
            const mySubmission = aObj.submissions.find(
                s => s.student?.toString() === student._id.toString()
            ) || null;
            delete aObj.submissions; // don't expose all students' data
            return { ...aObj, mySubmission };
        });

        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Student assignments error:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get single assignment detail for student
// @route   GET /api/teacher/student/assignments/:id
const getStudentAssignmentDetail = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id)
            .populate('department', 'name')
            .populate('course', 'name code')
            .populate('createdBy', 'name email');

        if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });

        // Check authorization if it's a targeted assignment
        if (assignment.targetStudents && assignment.targetStudents.length > 0) {
            const isTargeted = assignment.targetStudents.some(
                sid => sid.toString() === req.user._id.toString()
            );
            if (!isTargeted) {
                return res.status(403).json({ success: false, message: 'You are not authorized to view this assignment' });
            }
        }

        const aObj = assignment.toObject();
        const mySubmission = aObj.submissions.find(
            s => s.student?.toString() === req.user._id.toString()
        ) || null;
        delete aObj.submissions;

        res.json({ success: true, data: { ...aObj, mySubmission } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Student marks an assignment as submitted (with optional file upload)
// @route   PUT /api/teacher/student/assignments/:id/submit
const studentSubmitAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id);
        if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });

        // Build file info from multer (req.file) or fall back to body fields
        let fileUrl = req.body.fileUrl || '';
        let fileName = req.body.fileName || '';
        if (req.file) {
            // Build a URL that the frontend can use to download the file
            const host = req.protocol + '://' + req.get('host');
            fileUrl = `${host}/uploads/assignments/${req.file.filename}`;
            fileName = req.file.originalname;
        }

        const isLate = new Date() > new Date(assignment.dueDate);
        const newStatus = isLate ? 'Late' : 'Submitted';

        const submission = assignment.submissions.find(
            s => s.student.toString() === req.user._id.toString()
        );

        if (!submission) {
            // Student wasn't pre-enrolled → add a new submission entry
            assignment.submissions.push({
                student: req.user._id,
                status: newStatus,
                submittedAt: new Date(),
                fileUrl,
                fileName
            });
        } else {
            submission.status = newStatus;
            submission.submittedAt = new Date();
            submission.fileUrl = fileUrl || submission.fileUrl;
            submission.fileName = fileName || submission.fileName;
        }

        await assignment.save();
        res.json({
            success: true,
            message: isLate ? 'Assignment submitted late' : 'Assignment submitted successfully',
            data: { fileUrl, fileName, status: newStatus }
        });
    } catch (error) {
        console.error('Submit assignment error:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get student's own attendance summary across all subjects
// @route   GET /api/teacher/student/attendance
const getStudentAttendance = async (req, res) => {
    try {
        const studentId = req.user._id;

        // Find all attendance sessions that include this student
        const records = await Attendance.find({ 'records.student': studentId })
            .populate('department', 'name')
            .populate('course', 'name code')
            .sort({ date: -1 });

        // Build per-subject summary
        const subjectMap = {};
        const timeline = [];

        for (const session of records) {
            const myRecord = session.records.find(r => r.student.toString() === studentId.toString());
            if (!myRecord) continue;

            const key = session.subject;
            if (!subjectMap[key]) {
                subjectMap[key] = { subject: key, total: 0, present: 0, absent: 0, late: 0 };
            }
            subjectMap[key].total += 1;
            if (myRecord.status === 'Present') subjectMap[key].present += 1;
            else if (myRecord.status === 'Absent') subjectMap[key].absent += 1;
            else if (myRecord.status === 'Late') subjectMap[key].late += 1;

            timeline.push({
                date: session.date,
                subject: session.subject,
                status: myRecord.status,
                remarks: myRecord.remarks
            });
        }

        const subjectSummary = Object.values(subjectMap).map(s => ({
            ...s,
            attendancePercentage: s.total > 0 ? Math.round(((s.present + s.late) / s.total) * 100) : 0
        }));

        const overall = subjectSummary.reduce((acc, s) => {
            acc.total += s.total;
            acc.present += (s.present + s.late);
            return acc;
        }, { total: 0, present: 0 });

        res.json({
            success: true,
            data: {
                overall: {
                    totalClasses: overall.total,
                    present: overall.present,
                    attendancePercentage: overall.total > 0
                        ? Math.round((overall.present / overall.total) * 100) : 0
                },
                subjectSummary,
                timeline: timeline.slice(0, 30) // last 30 sessions
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get notifications for a student (from teachers targeting their class)
// @route   GET /api/teacher/student/notifications
const getStudentNotifications = async (req, res) => {
    try {
        const student = req.user;
        const deptId = student.department?._id || student.department;
        const courseId = student.course?._id || student.course;

        const notifications = await TeacherNotification.find({
            isActive: true,
            $or: [
                { targetType: 'All' },
                { targetType: 'Department', department: deptId },
                { targetType: 'Course', course: courseId },
                { targetType: 'Individual', targetStudents: student._id }
            ]
        })
            .populate('createdBy', 'name email')
            .populate('department', 'name')
            .populate('course', 'name code')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: notifications });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// ===================== ATTENDANCE CONTROLLERS =====================

// @desc    Mark attendance for a class session
// @route   POST /api/teacher/attendance
const markAttendance = async (req, res) => {
    try {
        const { date, subject, year, semester, records } = req.body;
        let department = req.body.department;
        let course = req.body.course;

        // If user is Teacher/HOD, override with their assigned department/course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            department = req.user.department?._id || req.user.department;
            course = req.user.course?._id || req.user.course;
        }

        if (!date || !subject || !department || !course || !year || !semester || !records) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        // Check if attendance already marked for this date and subject
        const existing = await Attendance.findOne({
            date: new Date(date),
            subject,
            department,
            course,
            year: parseInt(year),
            markedBy: req.user._id
        });

        if (existing) {
            existing.records = records;
            await existing.save();
            await existing.populate([
                { path: 'department', select: 'name' },
                { path: 'course', select: 'name code' },
                { path: 'records.student', select: 'name email' }
            ]);
            return res.json({ success: true, message: 'Attendance updated', data: existing });
        }

        const attendance = new Attendance({
            date: new Date(date),
            subject,
            department,
            course,
            year: parseInt(year),
            semester: semester.toString(),
            markedBy: req.user._id,
            records
        });

        await attendance.save();
        await attendance.populate([
            { path: 'department', select: 'name' },
            { path: 'course', select: 'name code' },
            { path: 'records.student', select: 'name email' }
        ]);

        res.status(201).json({ success: true, message: 'Attendance marked successfully', data: attendance });
    } catch (error) {
        console.error('Mark attendance error:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get attendance records (teacher's own records)
// @route   GET /api/teacher/attendance
const getAttendanceRecords = async (req, res) => {
    try {
        let { department, course, year, semester, startDate, endDate } = req.query;

        // If user is Teacher/HOD, override with their assigned department/course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            department = req.user.department?._id || req.user.department;
            course = req.user.course?._id || req.user.course;
        }

        const filter = { markedBy: req.user._id };

        if (department) filter.department = department;
        if (course) filter.course = course;
        if (year) filter.year = parseInt(year);
        if (semester) filter.semester = semester;
        if (startDate || endDate) {
            filter.date = {};
            if (startDate) filter.date.$gte = new Date(startDate);
            if (endDate) filter.date.$lte = new Date(endDate);
        }

        const records = await Attendance.find(filter)
            .populate('department', 'name')
            .populate('course', 'name code')
            .populate('records.student', 'name email')
            .sort({ date: -1 });

        res.json({ success: true, data: records });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get students for a class (to take attendance)
// @route   GET /api/teacher/class-students
const getClassStudents = async (req, res) => {
    try {
        const { year, semester } = req.query;
        let department = req.query.department;
        let course = req.query.course;

        // STRICT COURSE FILTERING FOR TEACHERS
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            department = req.user.department?._id || req.user.department;
            
            // Collect all allowed course IDs as strings
            const allowedCourses = [];
            if (req.user.course) {
                const profileCid = req.user.course?._id || req.user.course;
                if (profileCid) allowedCourses.push(profileCid.toString());
            }
            if (req.user.subjects && req.user.subjects.length > 0) {
                req.user.subjects.forEach(sub => {
                    const cid = sub.course?._id || sub.course;
                    if (cid && !allowedCourses.includes(cid.toString())) {
                        allowedCourses.push(cid.toString());
                    }
                });
            }

            // If a specific course was requested in the query, check if it's allowed
            if (req.query.course) {
                const requestedCourseStr = req.query.course.toString();
                if (!allowedCourses.includes(requestedCourseStr)) {
                    return res.json({ success: true, data: [], message: 'Access denied: You are not assigned to this course.' });
                }
                course = req.query.course;
            } else if (allowedCourses.length > 0) {
                // If no specific course requested, limit to ALL allowed courses
                course = { $in: allowedCourses };
            } else {
                // No courses assigned at all -> No students visible
                return res.json({ success: true, data: [], message: 'No courses assigned to your profile.' });
            }
        }

        if (!department) {
            return res.status(400).json({ success: false, message: 'Department is required' });
        }

        const filter = { role: 'Student', status: 'Active', department };

        if (course) filter.course = course;
        if (year) filter.year = parseInt(year);
        if (semester) {
            const semNum = semester.replace(/[^0-9]/g, '');
            if (semNum) {
                filter.semester = { $regex: new RegExp(`^(${semNum}|Semester ${semNum}|${semNum} Semester)$`, 'i') };
            } else {
                filter.semester = semester.toString();
            }
        }

        const students = await User.find(filter)
            .select('name email rollNumber studentId year semester')
            .populate('department', 'name')
            .populate('course', 'name code')
            .sort({ name: 1 });

        res.json({ success: true, data: students });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// ===================== INTERNAL MARKS CONTROLLERS =====================

// @desc    Enter internal marks for a student in an exam
// @route   POST /api/teacher/internal-marks
const enterInternalMarks = async (req, res) => {
    try {
        const { examId, results } = req.body;

        const exam = await Exam.findById(examId);
        if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });

        // Merge results
        for (const result of results) {
            const existingIdx = exam.results.findIndex(r => r.student.toString() === result.student);
            const percentage = (result.marksObtained / exam.maxMarks) * 100;
            let grade = 'F';
            if (percentage >= 90) grade = 'A+';
            else if (percentage >= 80) grade = 'A';
            else if (percentage >= 70) grade = 'B+';
            else if (percentage >= 60) grade = 'B';
            else if (percentage >= 50) grade = 'C+';
            else if (percentage >= 40) grade = 'C';
            else if (percentage >= 35) grade = 'D';

            const resultData = {
                student: result.student,
                marksObtained: result.marksObtained,
                grade,
                status: result.status || 'Present',
                remarks: result.remarks || ''
            };

            if (existingIdx >= 0) {
                exam.results[existingIdx] = { ...exam.results[existingIdx].toObject(), ...resultData };
            } else {
                exam.results.push(resultData);
            }
        }

        exam.updatedAt = new Date();
        await exam.save();

        await exam.populate('results.student', 'name email');
        res.json({ success: true, message: 'Internal marks saved successfully', data: exam });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// ===================== NOTIFICATION CONTROLLERS =====================

// @desc    Send notification to students
// @route   POST /api/teacher/notifications
const sendNotification = async (req, res) => {
    try {
        let { title, message, targetType, department, course, year, semester, targetStudents, priority } = req.body;

        // If user is Teacher/HOD, override with their assigned department/course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            department = req.user.department?._id || req.user.department;
            course = req.user.course?._id || req.user.course;

            // Restrict targetType: 'All' is for Admin/Higher only
            if (targetType === 'All') {
                targetType = 'Course'; // Default to their course if they try 'All'
            }
        }

        if (!title || !message) {
            return res.status(400).json({ success: false, message: 'Title and message are required' });
        }

        const notification = new TeacherNotification({
            title,
            message,
            createdBy: req.user._id,
            targetType: targetType || 'All',
            department: department || null,
            course: course || null,
            year: year ? parseInt(year) : null,
            semester: semester || null,
            targetStudents: targetStudents || [],
            priority: priority || 'Normal'
        });

        await notification.save();
        await notification.populate([
            { path: 'createdBy', select: 'name email' },
            { path: 'department', select: 'name' },
            { path: 'course', select: 'name code' }
        ]);

        res.status(201).json({ success: true, message: 'Notification sent successfully', data: notification });
    } catch (error) {
        console.error('Send notification error:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get teacher's sent notifications
// @route   GET /api/teacher/notifications
const getTeacherNotifications = async (req, res) => {
    try {
        const notifications = await TeacherNotification.find({ createdBy: req.user._id })
            .populate('department', 'name')
            .populate('course', 'name code')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: notifications });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Delete a notification
// @route   DELETE /api/teacher/notifications/:id
const deleteNotification = async (req, res) => {
    try {
        await TeacherNotification.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
        res.json({ success: true, message: 'Notification deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// ===================== ANALYTICS CONTROLLERS =====================

// @desc    Get teacher analytics
// @route   GET /api/teacher/analytics
const getTeacherAnalytics = async (req, res) => {
    try {
        const teacherId = req.user._id;

        // Assignment submission stats
        const assignments = await Assignment.find({ createdBy: teacherId }).lean();

        const assignmentStats = assignments.map(a => {
            const total = a.submissions.length;
            const submitted = a.submissions.filter(s => ['Submitted', 'Late', 'Graded'].includes(s.status)).length;
            const graded = a.submissions.filter(s => s.status === 'Graded').length;
            const pending = a.submissions.filter(s => s.status === 'Pending').length;

            return {
                title: a.title,
                subject: a.subject,
                dueDate: a.dueDate,
                total,
                submitted,
                graded,
                pending,
                submissionRate: total > 0 ? Math.round((submitted / total) * 100) : 0
            };
        });

        // Attendance stats
        const attendanceRecords = await Attendance.find({ markedBy: teacherId })
            .populate('records.student', 'name')
            .lean();

        // Student-wise attendance summary
        const studentAttendanceMap = {};
        for (const record of attendanceRecords) {
            for (const r of record.records) {
                const sid = r.student?._id?.toString();
                const sname = r.student?.name || 'Unknown';
                if (!sid) continue;

                if (!studentAttendanceMap[sid]) {
                    studentAttendanceMap[sid] = { name: sname, total: 0, present: 0, absent: 0, late: 0 };
                }
                studentAttendanceMap[sid].total += 1;
                if (r.status === 'Present') studentAttendanceMap[sid].present += 1;
                else if (r.status === 'Absent') studentAttendanceMap[sid].absent += 1;
                else if (r.status === 'Late') studentAttendanceMap[sid].late += 1;
            }
        }

        const attendanceStats = Object.entries(studentAttendanceMap).map(([id, data]) => ({
            studentId: id,
            name: data.name,
            totalClasses: data.total,
            present: data.present,
            absent: data.absent,
            late: data.late,
            attendancePercentage: data.total > 0 ? Math.round((data.present / data.total) * 100) : 0
        })).sort((a, b) => a.attendancePercentage - b.attendancePercentage);

        // Exam/subject-wise result analysis
        const exams = await Exam.find({ createdBy: teacherId })
            .populate('course', 'name code')
            .lean();

        const subjectResultMap = {};
        for (const exam of exams) {
            const subjectKey = exam.course?.name || exam.title;
            if (!subjectResultMap[subjectKey]) {
                subjectResultMap[subjectKey] = {
                    subject: subjectKey,
                    exams: 0,
                    totalStudents: 0,
                    passCount: 0,
                    totalMarks: 0,
                    maxMarks: 0
                };
            }
            subjectResultMap[subjectKey].exams += 1;
            const resultsWithMarks = exam.results.filter(r => r.marksObtained != null);
            subjectResultMap[subjectKey].totalStudents += resultsWithMarks.length;
            subjectResultMap[subjectKey].passCount += exam.results.filter(r => r.marksObtained >= exam.passingMarks).length;
            subjectResultMap[subjectKey].totalMarks += resultsWithMarks.reduce((s, r) => s + r.marksObtained, 0);
            subjectResultMap[subjectKey].maxMarks += exam.maxMarks * resultsWithMarks.length;
        }

        const subjectResults = Object.values(subjectResultMap).map(s => ({
            subject: s.subject,
            exams: s.exams,
            totalStudents: s.totalStudents,
            passRate: s.totalStudents > 0 ? Math.round((s.passCount / s.totalStudents) * 100) : 0,
            averageScore: s.maxMarks > 0 ? Math.round((s.totalMarks / s.maxMarks) * 100) : 0
        }));

        // Student performance summary (from exams)
        const studentPerfMap = {};
        for (const exam of exams) {
            for (const result of exam.results) {
                if (!result.student) continue;
                const sid = result.student.toString();
                if (!studentPerfMap[sid]) {
                    studentPerfMap[sid] = { totalMarks: 0, maxMarks: 0, examsCount: 0, passes: 0 };
                }
                if (result.marksObtained != null) {
                    studentPerfMap[sid].totalMarks += result.marksObtained;
                    studentPerfMap[sid].maxMarks += exam.maxMarks;
                    studentPerfMap[sid].examsCount += 1;
                    if (result.marksObtained >= exam.passingMarks) studentPerfMap[sid].passes += 1;
                }
            }
        }

        // Summary metrics
        const totalAssignments = assignments.length;
        const totalAttendanceSessions = attendanceRecords.length;
        const totalExams = exams.length;
        const overallSubmissionRate = assignmentStats.length > 0
            ? Math.round(assignmentStats.reduce((s, a) => s + a.submissionRate, 0) / assignmentStats.length)
            : 0;

        res.json({
            success: true,
            data: {
                summary: {
                    totalAssignments,
                    totalAttendanceSessions,
                    totalExams,
                    overallSubmissionRate
                },
                assignmentStats,
                attendanceStats,
                subjectResults
            }
        });
    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get per-student attendance summary for teacher's class (with optional month filter)
// @route   GET /api/teacher/attendance/student-summary
const getStudentAttendanceSummary = async (req, res) => {
    try {
        const { department, course, classYear, semester, month, year } = req.query;

        const filter = { markedBy: req.user._id };
        if (department) filter.department = department;
        if (course) filter.course = course;
        if (classYear) filter.year = parseInt(classYear);
        if (semester) filter.semester = semester;

        // Month filter: month=3&year=2025 → March 2025
        let monthFilter = null;
        if (month && calYear) {
            const m = parseInt(month);
            const y = parseInt(calYear);
            const start = new Date(y, m - 1, 1);
            const end = new Date(y, m, 0, 23, 59, 59);
            monthFilter = { $gte: start, $lte: end };
        }

        // Fetch all sessions (no date filter) for TOTAL calculation
        const allSessions = await Attendance.find(filter)
            .populate('records.student', 'name email')
            .lean();

        // Build per-student total map
        const studentMap = {};

        for (const session of allSessions) {
            for (const r of session.records) {
                const sid = r.student?._id?.toString();
                if (!sid) continue;
                if (!studentMap[sid]) {
                    studentMap[sid] = {
                        studentId: sid,
                        name: r.student.name || 'Unknown',
                        email: r.student.email || '',
                        totalClasses: 0,
                        present: 0,
                        absent: 0,
                        late: 0,
                        excused: 0,
                        monthlyBreakdown: {} // "YYYY-MM" -> { total, present }
                    };
                }
                const s = studentMap[sid];
                s.totalClasses += 1;
                if (r.status === 'Present') s.present += 1;
                else if (r.status === 'Absent') s.absent += 1;
                else if (r.status === 'Late') s.late += 1;
                else if (r.status === 'Excused') s.excused += 1;

                // Monthly breakdown
                const d = new Date(session.date);
                const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                if (!s.monthlyBreakdown[monthKey]) {
                    s.monthlyBreakdown[monthKey] = { total: 0, present: 0, late: 0 };
                }
                s.monthlyBreakdown[monthKey].total += 1;
                if (r.status === 'Present') s.monthlyBreakdown[monthKey].present += 1;
                if (r.status === 'Late') s.monthlyBreakdown[monthKey].late += 1;
            }
        }

        // Build response
        const selectedMonthKey = (month && calYear)
            ? `${parseInt(calYear)}-${String(parseInt(month)).padStart(2, '0')}`
            : null;

        const result = Object.values(studentMap).map(s => {
            const attendancePercentage = s.totalClasses > 0
                ? Math.round(((s.present + s.late) / s.totalClasses) * 100)
                : 0;

            const monthly = selectedMonthKey && s.monthlyBreakdown[selectedMonthKey]
                ? s.monthlyBreakdown[selectedMonthKey]
                : null;

            const monthlyPercentage = monthly && monthly.total > 0
                ? Math.round(((monthly.present + monthly.late) / monthly.total) * 100)
                : (selectedMonthKey ? 0 : null);

            const monthlyClasses = monthly ? monthly.total : 0;
            const monthlyPresent = monthly ? (monthly.present + monthly.late) : 0;

            return {
                studentId: s.studentId,
                name: s.name,
                email: s.email,
                totalClasses: s.totalClasses,
                present: s.present,
                absent: s.absent,
                late: s.late,
                excused: s.excused,
                attendancePercentage,
                monthlyClasses,
                monthlyPresent,
                monthlyPercentage,
                monthlyBreakdown: s.monthlyBreakdown
            };
        }).sort((a, b) => a.attendancePercentage - b.attendancePercentage); // at-risk first

        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Student attendance summary error:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get detailed student directory with stats (attendance, assignments)
// @route   GET /api/teacher/student-directory-stats
const getTeacherStudentStats = async (req, res) => {
    try {
        const teacherId = req.user._id;
        const { year, semester, course: queryCourse } = req.query;
        let departmentId = req.user.department?._id || req.user.department;
        
        // Collect all allowed courses as strings
        const allowedCourses = [];
        if (req.user.course) {
            const profileCid = req.user.course?._id || req.user.course;
            if (profileCid) allowedCourses.push(profileCid.toString());
        }
        if (req.user.subjects && req.user.subjects.length > 0) {
            req.user.subjects.forEach(sub => {
                // Ensure we ONLY take the course ID, as a string
                const cid = sub.course?._id || sub.course;
                if (cid && !allowedCourses.includes(cid.toString())) {
                    allowedCourses.push(cid.toString());
                }
            });
        }

        // If no courses assigned to this teacher, they can see NO students
        if (allowedCourses.length === 0) {
            return res.json({ success: true, data: [], message: 'No courses assigned to your profile.' });
        }

        const filter = {
            role: 'Student',
            department: departmentId
        };

        // Enforce course filtering strictly
        if (queryCourse) {
            if (!allowedCourses.includes(queryCourse.toString())) {
                return res.json({ success: true, data: [], message: 'Access denied: You are not assigned to this course.' });
            }
            filter.course = queryCourse;
        } else {
            filter.course = { $in: allowedCourses };
        }


        if (year) {
            filter.year = parseInt(year);
        }

        if (semester) {
            const semNum = semester.replace(/[^0-9]/g, '');
            if (semNum) {
                filter.semester = { $regex: new RegExp(`^(${semNum}|Semester ${semNum}|${semNum} Semester)$`, 'i') };
            } else {
                filter.semester = semester.toString();
            }
        }

        const students = await User.find(filter)
            .select('name email rollNumber studentId profileVerificationStatus status course year semester phone address')
            .populate('course', 'name code')
            .lean();

        // 2. Get attendance sessions marked by this teacher
        const attendanceRecords = await Attendance.find({ markedBy: teacherId }).lean();
        const studentAttendance = {};
        for (const record of attendanceRecords) {
            for (const r of record.records) {
                const sid = r.student.toString();
                if (!studentAttendance[sid]) {
                    studentAttendance[sid] = { total: 0, present: 0 };
                }
                studentAttendance[sid].total += 1;
                if (r.status === 'Present' || r.status === 'Late') {
                    studentAttendance[sid].present += 1;
                }
            }
        }

        // 3. Get assignment counts
        const assignments = await Assignment.find({ createdBy: teacherId }).lean();
        const studentAssignments = {};
        const totalAssignments = assignments.length;

        for (const assign of assignments) {
            for (const sub of assign.submissions) {
                const sid = sub.student.toString();
                if (['Submitted', 'Late', 'Graded'].includes(sub.status)) {
                    studentAssignments[sid] = (studentAssignments[sid] || 0) + 1;
                }
            }
        }

        // 4. Merge
        const result = students.map(student => {
            const sid = student._id.toString();
            const att = studentAttendance[sid] || { total: 0, present: 0 };
            const assignCount = studentAssignments[sid] || 0;

            return {
                ...student,
                attendance: {
                    total: att.total,
                    present: att.present,
                    percentage: att.total > 0 ? Math.round((att.present / att.total) * 100) : 0
                },
                assignments: {
                    submittedCount: assignCount,
                    totalCount: totalAssignments,
                    submissionRate: totalAssignments > 0 ? Math.round((assignCount / totalAssignments) * 100) : 0
                }
            };
        });

        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Teacher student stats error:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

module.exports = {
    // Assignments (teacher)
    createAssignment,
    getTeacherAssignments,
    getAssignmentById,
    updateAssignment,
    deleteAssignment,
    gradeSubmission,
    // Assignments (student-facing)
    getStudentAssignments,
    getStudentAssignmentDetail,
    studentSubmitAssignment,
    // Attendance (teacher)
    markAttendance,
    getAttendanceRecords,
    getClassStudents,
    getStudentAttendanceSummary,
    getTeacherStudentStats,
    // Attendance (student-facing)
    getStudentAttendance,
    // Internal Marks
    enterInternalMarks,
    // Notifications (teacher)
    sendNotification,
    getTeacherNotifications,
    deleteNotification,
    // Notifications (student-facing)
    getStudentNotifications,
    // Analytics
    getTeacherAnalytics,
    teacherSubmitForStudent
};
