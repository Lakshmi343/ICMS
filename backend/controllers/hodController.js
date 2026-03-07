const FacultyTask = require('../models/FacultyTask');
const User = require('../models/User');

/**
 * @desc    HOD Assigns task to teacher
 * @route   POST /api/hod/tasks
 */
const assignTask = async (req, res) => {
    try {
        const { title, description, assignedTo, dueDate } = req.body;
        const assignedBy = req.user._id;
        const department = req.user.department?._id || req.user.department;

        if (!title || !assignedTo || !dueDate) {
            return res.status(400).json({ success: false, message: 'Title, Assigned Teacher, and Due Date are required' });
        }

        // Verify assignedTo is a teacher in the same department
        const teacher = await User.findOne({ _id: assignedTo, role: 'Teacher', department });
        if (!teacher) {
            return res.status(404).json({ success: false, message: 'Teacher not found or not in your department' });
        }

        const task = await FacultyTask.create({
            title,
            description,
            assignedBy,
            assignedTo,
            department,
            dueDate
        });

        res.status(201).json({ success: true, message: 'Task assigned successfully', data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    HOD gets all tasks assigned by them
 * @route   GET /api/hod/tasks
 */
const getAssignedTasks = async (req, res) => {
    try {
        const tasks = await FacultyTask.find({ assignedBy: req.user._id })
            .populate('assignedTo', 'name email')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    Teacher gets tasks assigned to them
 * @route   GET /api/teacher/tasks
 */
const getTeacherTasks = async (req, res) => {
    try {
        const tasks = await FacultyTask.find({ assignedTo: req.user._id })
            .populate('assignedBy', 'name email')
            .sort({ dueDate: 1 });

        res.json({ success: true, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    Teacher submits a task
 * @route   PUT /api/teacher/tasks/:id/submit
 */
const submitTask = async (req, res) => {
    try {
        const { content } = req.body;
        const task = await FacultyTask.findOne({ _id: req.params.id, assignedTo: req.user._id });

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found or not assigned to you' });
        }

        // Handle file upload if any (assuming single file from multer 'file')
        let fileUrl = '';
        let fileName = '';

        if (req.file) {
            const host = req.protocol + '://' + req.get('host');
            fileUrl = `${host}/uploads/submissions/${req.file.filename}`;
            fileName = req.file.originalname;
        }

        task.submission = {
            content: content || task.submission.content,
            fileUrl: fileUrl || task.submission.fileUrl,
            fileName: fileName || task.submission.fileName,
            submittedAt: new Date()
        };
        task.status = 'Submitted';

        await task.save();

        res.json({ success: true, message: 'Task submitted successfully', data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

/**
 * @desc    HOD updates task status (Complete/Reject)
 * @route   PATCH /api/hod/tasks/:id/status
 */
const updateTaskStatus = async (req, res) => {
    try {
        const { status, feedback } = req.body;
        const task = await FacultyTask.findOne({ _id: req.params.id, assignedBy: req.user._id });

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        if (status) task.status = status;
        if (feedback) task.feedback = feedback;

        await task.save();
        res.json({ success: true, message: `Task marked as ${status}`, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

module.exports = {
    assignTask,
    getAssignedTasks,
    getTeacherTasks,
    submitTask,
    updateTaskStatus
};
