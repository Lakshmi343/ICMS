const StudyNote = require('../models/StudyNote');
const User = require('../models/User');

// Debug endpoint to check student data and available notes
const debugStudentNotes = async (req, res) => {
    try {
        if (req.user.role !== 'Student') {
            return res.status(403).json({
                success: false,
                message: 'This endpoint is for students only'
            });
        }

        // Get student's full data
        const student = await User.findById(req.user._id)
            .populate('department', 'name')
            .populate('course', 'name code')
            .populate('degree', 'name code');

        // Get all notes to see what's available
        const allNotes = await StudyNote.find({ isActive: true })
            .populate('uploadedBy', 'name email role')
            .populate('department', 'name')
            .populate('course', 'name code')
            .sort({ createdAt: -1 });

        // Get filtered notes for this student
        const filteredNotes = await StudyNote.find({
            department: req.user.department,
            course: req.user.course,
            year: req.user.year,
            semester: req.user.semester,
            isActive: true
        })
            .populate('uploadedBy', 'name email role')
            .populate('department', 'name')
            .populate('course', 'name code')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            debug: {
                student: {
                    _id: student._id,
                    name: student.name,
                    email: student.email,
                    role: student.role,
                    department: student.department,
                    course: student.course,
                    year: student.year,
                    semester: student.semester,
                    degree: student.degree
                },
                filters: {
                    department: req.user.department,
                    course: req.user.course,
                    year: req.user.year,
                    semester: req.user.semester
                },
                allNotesCount: allNotes.length,
                filteredNotesCount: filteredNotes.length,
                sampleNotes: allNotes.slice(0, 3).map(note => ({
                    title: note.title,
                    department: note.department?.name,
                    course: note.course?.name,
                    year: note.year,
                    semester: note.semester
                })),
                filteredSampleNotes: filteredNotes.slice(0, 3).map(note => ({
                    title: note.title,
                    department: note.department?.name,
                    course: note.course?.name,
                    year: note.year,
                    semester: note.semester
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

module.exports = { debugStudentNotes };
