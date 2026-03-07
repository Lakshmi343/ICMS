const LeaveApplication = require('../models/LeaveApplication');
const User = require('../models/User');

// Apply for leave
exports.applyLeave = async (req, res) => {
    try {
        const { leaveType, startDate, endDate, reason, attachments } = req.body;

        const newLeave = new LeaveApplication({
            student: req.user.id,
            leaveType,
            startDate,
            endDate,
            reason,
            attachments
        });

        await newLeave.save();
        res.status(201).json({ success: true, message: 'Leave application submitted successfully', data: newLeave });
    } catch (error) {
        console.error('Error applying for leave:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// Get student's own leaves
exports.getMyLeaves = async (req, res) => {
    try {
        const leaves = await LeaveApplication.find({ student: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: leaves });
    } catch (error) {
        console.error('Error fetching leaves:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// Get all leaves (for Teachers/Admin) - filtered by dept/year etc if needed
exports.getAllLeaves = async (req, res) => {
    try {
        // Teachers should ideally see leaves from their assigned students/classes.
        // For now, fetching all pending leaves or filtering by status.
        const { status } = req.query;
        let query = {};
        if (status) {
            query.status = status;
        }

        const leaves = await LeaveApplication.find(query)
            .populate('student', 'name email department year course semester') // Populate student details
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, data: leaves });
    } catch (error) {
        console.error('Error fetching all leaves:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// Update leave status (Approve/Reject)
exports.updateLeaveStatus = async (req, res) => {
    try {
        const { status, rejectionReason } = req.body;

        const leave = await LeaveApplication.findById(req.params.id);
        if (!leave) {
            return res.status(404).json({ success: false, message: 'Leave application not found' });
        }

        leave.status = status;
        if (status === 'Rejected') {
            leave.rejectionReason = rejectionReason;
        }
        leave.approvedBy = req.user.id;

        await leave.save();
        res.status(200).json({ success: true, message: `Leave application ${status.toLowerCase()} successfully`, data: leave });
    } catch (error) {
        console.error('Error updating leave status:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};
