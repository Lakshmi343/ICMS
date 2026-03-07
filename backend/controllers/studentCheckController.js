const User = require('../models/User');
const StudyNote = require('../models/StudyNote');

const checkStudentData = async (req, res) => {
    try {
        // Get current student data
        const student = await User.findById(req.user._id)
            .populate('department', 'name')
            .populate('course', 'name code')
            .populate('degree', 'name code');

        // Get all study notes
        const allNotes = await StudyNote.find({ isActive: true })
            .populate('uploadedBy', 'name email role')
            .populate('department', 'name')
            .populate('course', 'name code')
            .sort({ createdAt: -1 });

        // Get notes that should match this student
        let matchingNotes = [];
        if (student.department && student.course && student.year && student.semester) {
            matchingNotes = await StudyNote.find({
                department: student.department,
                course: student.course,
                year: student.year,
                semester: student.semester,
                isActive: true
            })
                .populate('uploadedBy', 'name email role')
                .populate('department', 'name')
                .populate('course', 'name code')
                .sort({ createdAt: -1 });
        }

        res.json({
            success: true,
            student: {
                name: student.name,
                email: student.email,
                department: student.department,
                course: student.course,
                year: student.year,
                semester: student.semester,
                hasCompleteData: !!(student.department && student.course && student.year && student.semester)
            },
            notes: {
                total: allNotes.length,
                matching: matchingNotes.length,
                allNotes: allNotes.map(note => ({
                    title: note.title,
                    department: note.department?.name,
                    course: note.course?.name,
                    year: note.year,
                    semester: note.semester,
                    uploadedBy: note.uploadedBy?.name
                })),
                matchingNotes: matchingNotes.map(note => ({
                    title: note.title,
                    department: note.department?.name,
                    course: note.course?.name,
                    year: note.year,
                    semester: note.semester,
                    uploadedBy: note.uploadedBy?.name
                }))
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

module.exports = { checkStudentData };
