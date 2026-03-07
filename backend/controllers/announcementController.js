const Announcement = require('../models/Announcement');

// Create Announcement
exports.createAnnouncement = async (req, res) => {
    try {
        const { title, content, type, targetAudience } = req.body;

        const newAnnouncement = new Announcement({
            title,
            content,
            type,
            targetAudience,
            postedBy: req.user.id
        });

        await newAnnouncement.save();
        res.status(201).json({ success: true, message: 'Announcement created successfully', data: newAnnouncement });
    } catch (error) {
        console.error('Error creating announcement:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// Get Announcements (with filtering for students)
exports.getAnnouncements = async (req, res) => {
    try {
        const { role } = req.user;
        const { type } = req.query;

        let query = { isActive: true };

        if (type) {
            query.type = type;
        }

        // If student, filter based on their academic details + 'all' announcements
        if (role === 'Student') {
            const department = req.user.department?._id || req.user.department;
            const course = req.user.course?._id || req.user.course;
            const year = req.user.year;

            query = {
                isActive: true,
                $or: [
                    { 'targetAudience.all': true },
                    {
                        $and: [
                            { $or: [{ 'targetAudience.department': department }, { 'targetAudience.department': { $size: 0 } }] },
                            { $or: [{ 'targetAudience.year': year }, { 'targetAudience.year': { $size: 0 } }] },
                            { $or: [{ 'targetAudience.course': course }, { 'targetAudience.course': { $size: 0 } }] }
                        ]
                    }
                ]
            };

            if (type) {
                query.type = type;
            }
        }

        const announcements = await Announcement.find(query).sort({ createdAt: -1 }).populate('postedBy', 'name role');
        res.status(200).json({ success: true, data: announcements });
    } catch (error) {
        console.error('Error fetching announcements:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.deleteAnnouncement = async (req, res) => {
    try {
        await Announcement.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Announcement deleted successfully' });
    } catch (error) {
        console.error('Error deleting announcement:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};
