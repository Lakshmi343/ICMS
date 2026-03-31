const Subject = require('../models/Subject');
const User = require('../models/User');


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


const createSubject = async (req, res) => {
    try {
        const { name, code, department, course, semester, year, credits, description } = req.body;

        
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


const deleteSubject = async (req, res) => {
    try {
        const subject = await Subject.findById(req.params.id);

        if (!subject) {
            return res.status(404).json({ success: false, message: 'Subject not found' });
        }

        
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
            const existingSubject = await Subject.findOne({ code: code.toUpperCase() });
            if (existingSubject) {
                continue; 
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

// @desc    Get subjects assigned to a specific teacher
// @route   GET /api/academic/teacher-subjects/:teacherId
const getTeacherSubjects = async (req, res) => {
    try {
        const teacherId = req.params.teacherId;
        
        // Find the teacher to get their assigned subjects
        const teacher = await User.findById(teacherId).populate('subjects');
        
        if (!teacher) {
            return res.status(404).json({ success: false, message: 'Teacher not found' });
        }
        
        // Get subjects assigned to this teacher
        const subjects = await Subject.find({
            _id: { $in: teacher.subjects || [] },
            status: 'Active'
        })
        .populate('department', 'name code')
        .populate('course', 'name code')
        .sort({ name: 1 });

        res.json({ success: true, data: subjects });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

module.exports = {
    getSubjects,
    createSubject,
    createSubjectsBulk,
    updateSubject,
    deleteSubject,
    getTeacherSubjects
};
