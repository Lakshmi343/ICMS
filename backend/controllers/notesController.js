const StudyNote = require('../models/StudyNote');
const Course = require('../models/Course');
const path = require('path');
const fs = require('fs');

// @desc    Upload a new study note
// @route   POST /api/notes/upload
// @access  Private (Teacher/HOD only)
const uploadNote = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        let { title, description, department, course, year, semester, tags } = req.body;

        // If user is Teacher/HOD, override with their assigned department/course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            department = req.user.department?._id || req.user.department;
            course = req.user.course?._id || req.user.course;

            if (!department || !course) {
                if (req.file) fs.unlinkSync(req.file.path);
                return res.status(400).json({
                    success: false,
                    message: `Your account must be assigned a department and course to upload notes. Current: Dept: ${department}, Course: ${course}`
                });
            }
        }

        // Validate required fields
        if (!title || !department || !course || !year || !semester) {
            // Delete uploaded file if validation fails
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({
                success: false,
                message: 'Title, department, course, year, and semester are required'
            });
        }

        const studyNote = await StudyNote.create({
            title,
            description,
            fileName: req.file.originalname,
            filePath: req.file.path,
            fileSize: req.file.size,
            fileType: req.file.mimetype,
            uploadedBy: req.user._id,
            department,
            course,
            year: parseInt(year),
            semester,
            tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : [],
            targetStudents: req.body.targetStudents ? (Array.isArray(req.body.targetStudents) ? req.body.targetStudents : [req.body.targetStudents]) : []
        });

        await studyNote.populate('uploadedBy department course', 'name email');

        res.status(201).json({
            success: true,
            message: 'Study note uploaded successfully',
            note: studyNote
        });
    } catch (error) {
        // Delete uploaded file if database operation fails
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get all notes with filters
// @route   GET /api/notes
// @access  Private
const getNotes = async (req, res) => {
    try {
        const { department, course, year, semester, search, degreeType } = req.query;

        const filter = { isActive: true };

        if (department) filter.department = department;
        if (year) filter.year = Number(year);
        if (semester) filter.semester = { $in: [semester, `Semester ${semester}`, semester.toString().replace('Semester ', '')] };

        // Handle Degree Type Filter (Find courses with this degree type)
        if (degreeType) {
            const coursesWithDegree = await Course.find({ degreeType }).distinct('_id');

            if (course) {
                // If specific course is requested, verify it belongs to the degree type
                const courseIdStr = course.toString();
                const validCourse = coursesWithDegree.some(id => id.toString() === courseIdStr);
                if (!validCourse) {
                    return res.json({ success: true, count: 0, notes: [] });
                }
                filter.course = course;
            } else {
                filter.course = { $in: coursesWithDegree };
            }
        } else if (course) {
            filter.course = course;
        }

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        const notes = await StudyNote.find(filter)
            .populate('uploadedBy', 'name email role')
            .populate('department', 'name')
            .populate({
                path: 'course',
                select: 'name code degreeType',
                populate: { path: 'degreeType', select: 'name code' }
            })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: notes.length,
            notes
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get notes uploaded by current user
// @route   GET /api/notes/my-notes
// @access  Private (Teacher/HOD only)
const getMyNotes = async (req, res) => {
    try {
        let { course, year, semester, search } = req.query;
        let department = null;

        // If user is Teacher/HOD, override with their assigned department/course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            department = req.user.department?._id || req.user.department;
            course = req.user.course?._id || req.user.course;
        }

        const filter = {
            uploadedBy: req.user._id,
            isActive: true
        };

        if (department) filter.department = department;
        if (course) filter.course = course;
        if (year) filter.year = Number(year);
        if (semester) filter.semester = { $in: [semester, `Semester ${semester}`, semester.toString().replace('Semester ', '')] };

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        const notes = await StudyNote.find(filter)
            .populate('department', 'name')
            .populate('course', 'name')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: notes.length,
            notes
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get notes for current student
// @route   GET /api/notes/student
// @access  Private (Student only)
const getStudentNotes = async (req, res) => {
    try {
        if (req.user.role !== 'Student') {
            return res.status(403).json({
                success: false,
                message: 'This endpoint is for students only'
            });
        }

        // Debug: Log student data
        console.log('Student Notes Request - User Data:', {
            userId: req.user._id,
            name: req.user.name,
            email: req.user.email,
            department: req.user.department,
            course: req.user.course,
            year: req.user.year,
            semester: req.user.semester
        });

        // Check if student has complete data
        if (!req.user.department || !req.user.course || !req.user.year || !req.user.semester) {
            console.log('Student missing required data:', {
                department: !!req.user.department,
                course: !!req.user.course,
                year: !!req.user.year,
                semester: !!req.user.semester
            });

            return res.json({
                success: true,
                count: 0,
                notes: [],
                message: 'Complete academic information (department, course, year, semester) is required to access study notes'
            });
        }

        const { semester, year, search } = req.query;
        const studentId = req.user._id;

        const filterQuery = {
            isActive: true,
            $or: [
                {
                    department: req.user.department?._id || req.user.department,
                    course: req.user.course?._id || req.user.course,
                    year: year ? Number(year) : Number(req.user.year),
                    semester: semester ? { $in: [semester, `Semester ${semester}`, semester.toString().replace('Semester ', '')] } : { $in: [req.user.semester, `Semester ${req.user.semester}`, req.user.semester?.toString().replace('Semester ', '')] },
                    targetStudents: { $size: 0 }
                },
                { targetStudents: studentId }
            ]
        };

        if (search) {
            filterQuery.$or.push(
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            );
        }

        console.log('Filter Query:', filterQuery);

        const notes = await StudyNote.find(filterQuery)
            .populate('uploadedBy', 'name email role')
            .populate('department', 'name')
            .populate('course', 'name code')
            .sort({ createdAt: -1 });

        console.log(`Found ${notes.length} notes for student ${req.user.name}`);

        // Fallback: if no notes matched, try without year/semester filter
        let finalNotes = notes;
        if (notes.length === 0) {
            const fallbackQuery = {
                department: filterQuery.department,
                course: filterQuery.course,
                isActive: true
            };
            finalNotes = await StudyNote.find(fallbackQuery)
                .populate('uploadedBy', 'name email role')
                .populate('department', 'name')
                .populate('course', 'name code')
                .sort({ createdAt: -1 });
            console.log(`Fallback found ${finalNotes.length} notes`);
        }

        res.json({
            success: true,
            count: finalNotes.length,
            notes: finalNotes,
            studentInfo: {
                department: req.user.department,
                course: req.user.course,
                year: req.user.year,
                semester: req.user.semester
            }
        });
    } catch (error) {
        console.error('Error in getStudentNotes:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get single note
// @route   GET /api/notes/:id
// @access  Private
const getNote = async (req, res) => {
    try {
        const note = await StudyNote.findById(req.params.id)
            .populate('uploadedBy', 'name email role')
            .populate('department', 'name')
            .populate('course', 'name');

        if (!note || !note.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        res.json({
            success: true,
            note
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update note metadata
// @route   PUT /api/notes/:id
// @access  Private (Uploader only)
const updateNote = async (req, res) => {
    try {
        const note = await StudyNote.findById(req.params.id);

        if (!note || !note.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        // Check if user is the uploader
        if (note.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only update your own notes'
            });
        }

        const { title, description, tags } = req.body;

        if (title) note.title = title;
        if (description !== undefined) note.description = description;
        if (tags) note.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());

        await note.save();
        await note.populate('uploadedBy department course', 'name email');

        res.json({
            success: true,
            message: 'Note updated successfully',
            note
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete note (soft delete)
// @route   DELETE /api/notes/:id
// @access  Private (Uploader only)
const deleteNote = async (req, res) => {
    try {
        const note = await StudyNote.findById(req.params.id);

        if (!note || !note.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        // Check if user is the uploader
        if (note.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only delete your own notes'
            });
        }

        note.isActive = false;
        await note.save();

        res.json({
            success: true,
            message: 'Note deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Download note file
// @route   GET /api/notes/:id/download
// @access  Private
const downloadNote = async (req, res) => {
    try {
        const note = await StudyNote.findById(req.params.id);

        if (!note || !note.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        // Check if file exists
        if (!fs.existsSync(note.filePath)) {
            return res.status(404).json({
                success: false,
                message: 'File not found on server'
            });
        }

        // Set headers for download
        res.setHeader('Content-Type', note.fileType);
        res.setHeader('Content-Disposition', `attachment; filename="${note.fileName}"`);
        res.setHeader('Content-Length', note.fileSize);

        // Stream the file
        const fileStream = fs.createReadStream(note.filePath);
        fileStream.pipe(res);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

module.exports = {
    uploadNote,
    getNotes,
    getMyNotes,
    getStudentNotes,
    getNote,
    updateNote,
    deleteNote,
    downloadNote
};
