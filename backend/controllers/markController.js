const Mark = require('../models/Mark');

exports.createMark = async (req, res) => {
    try {
        const mark = await Mark.create({ ...req.body, teacher: req.user._id });
        res.status(201).json({ success: true, data: mark });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

exports.updateMark = async (req, res) => {
    try {
        const mark = await Mark.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        res.json({ success: true, data: mark });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

exports.deleteMark = async (req, res) => {
    try {
        await Mark.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

exports.getDepartmentMarksForTeacher = async (req, res) => {
    try {
        let department = req.query.department;
        let course = req.query.course;

        // If user is Teacher/HOD, override with their assigned department/course
        if (req.user.role === 'Teacher' || req.user.role === 'HOD') {
            department = req.user.department?._id || req.user.department;
            course = req.user.course?._id || req.user.course;
        }

        const filter = { department };
        if (course) filter.course = course;

        const marks = await Mark.find(filter)
            .populate('student', 'name rollNumber email displayId studentId')
            .sort({ date: -1 });
        res.json({ success: true, data: marks });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

exports.getStudentMarks = async (req, res) => {
    try {
        const studentId = req.params.studentId || req.user._id;
        const marks = await Mark.find({ student: studentId })
            .populate('teacher', 'name')
            .sort({ date: -1 });
        res.json({ success: true, data: marks });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};
