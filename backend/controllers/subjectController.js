const Subject = require('../models/Subject');
const User = require('../models/User');

// @desc Get all subjects with optional filters
// @route GET /api/subjects
// @access Private
const getSubjects = async (req, res) => {
    try {
        const { department, course, year, semester } = req.query;
        const filter = { status: 'Active' };

        if (department) filter.department = department;
        if (course) filter.course = course;
        if (year) filter.year = Number(year);
        if (semester) filter.semester = semester;

        const subjects = await Subject.find(filter)
            .populate('department', 'name code')
            .populate('course', 'name code')
            .sort({ name: 1 });

        res.json({ success: true, data: subjects });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc Create a new subject
// @route POST /api/subjects
// @access Admin
const createSubject = async (req, res) => {
    try {
        const { name, code, department, course, semester, year, credits, description } = req.body;

        // Check if subject code already exists
        const existingSubject = await Subject.findOne({ code: code.toUpperCase() });
        if (existingSubject) {
            return res.status(400).json({ success: false, message: 'Subject with this code already exists' });
        }

        const subject = await Subject.create({
            name,
            code,
            department,
            course,
            semester,
            year,
            credits,
            description
        });

        // 🟢 AUTOMATICALLY ASSIGN TO STUDENTS
        // Find all students in this exact class
        const studentFilter = {
            role: 'Student',
            department: department,
            course: course,
            year: Number(year),
            semester: semester
        };

        const updateResult = await User.updateMany(
            studentFilter,
            { $addToSet: { subjects: subject._id } }
        );

        res.status(201).json({
            success: true,
            data: subject,
            assignedCount: updateResult.modifiedCount,
            message: `Subject created and assigned to ${updateResult.modifiedCount} students.`
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc Update an existing subject
// @route PUT /api/subjects/:id
// @access Admin
const updateSubject = async (req, res) => {
    try {
        const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!subject) {
            return res.status(404).json({ success: false, message: 'Subject not found' });
        }

        res.json({ success: true, data: subject });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc Delete a subject
// @route DELETE /api/subjects/:id
// @access Admin
const deleteSubject = async (req, res) => {
    try {
        const subject = await Subject.findById(req.params.id);

        if (!subject) {
            return res.status(404).json({ success: false, message: 'Subject not found' });
        }

        // Remove from all students first
        await User.updateMany(
            { subjects: subject._id },
            { $pull: { subjects: subject._id } }
        );

        await Subject.findByIdAndDelete(req.params.id);

        res.json({ success: true, message: 'Subject deleted and unassigned successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc Create multiple subjects at once
// @route POST /api/academic/subjects/bulk
// @access Admin/HOD
const createSubjectsBulk = async (req, res) => {
    try {
        const { department, course, year, semester, subjects } = req.body;

        if (!subjects || !Array.isArray(subjects) || subjects.length === 0) {
            return res.status(400).json({ success: false, message: 'Please provide an array of subjects' });
        }

        const createdSubjects = [];
        let totalAssigned = 0;

        for (const sub of subjects) {
            const { name, code, credits, description } = sub;

            // Check if subject code already exists in DB
            const existingSubject = await Subject.findOne({ code: code.toUpperCase() });
            if (existingSubject) {
                continue; // Skip existing ones or handle as error? User probably wants to know. For now skip.
            }

            const subject = await Subject.create({
                name,
                code,
                department,
                course,
                semester,
                year,
                credits,
                description
            });

            createdSubjects.push(subject);

            // 🟢 AUTOMATICALLY ASSIGN TO STUDENTS
            const studentFilter = {
                role: 'Student',
                department: department,
                course: course,
                year: Number(year),
                semester: semester
            };

            const updateResult = await User.updateMany(
                studentFilter,
                { $addToSet: { subjects: subject._id } }
            );

            totalAssigned += updateResult.modifiedCount;
        }

        res.status(201).json({
            success: true,
            data: createdSubjects,
            assignedCount: totalAssigned,
            message: `${createdSubjects.length} subjects created and assigned successfully.`
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = {
    getSubjects,
    createSubject,
    createSubjectsBulk,
    updateSubject,
    deleteSubject
};
