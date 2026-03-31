const Timetable = require('../models/Timetable');

// @desc    Get HOD timetable
// @route   GET /api/hod/timetable
const getHODTimetable = async (req, res) => {
    try {
        const { department, teacher, year, semester, type } = req.query;

        const filter = {};
        if (department) filter.department = department;
        if (teacher) filter.teacher = teacher;
        if (year) filter.year = parseInt(year);
        if (semester) {
            // Ensure semester is stored as "Semester X" string
            filter.semester = semester.toString().includes('Semester') ? semester : `Semester ${semester}`;
        }
        const timetableType = type || 'Regular';
        if (timetableType) filter.type = timetableType;
        filter.isActive = true;

        const timetable = await Timetable.find(filter)
            .populate('department', 'name')
            .populate('teacher', 'name email')
            .populate('course', 'name')
            .sort({ year: 1, semester: 1 });

        res.json({ success: true, data: timetable });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Save HOD timetable
// @route   POST /api/hod/timetable
const saveHODTimetable = async (req, res) => {
    try {
        const { department, teacher, year, semester, type, schedule } = req.body;

        // Validate required fields
        if (!department || !teacher || !year || !semester || !schedule) {
            return res.status(400).json({
                success: false,
                message: 'Department, teacher, year, semester, and schedule are required'
            });
        }

        // Normalize semester to "Semester X" string
        const semesterStr = semester.toString().includes('Semester') ? semester : `Semester ${semester}`;

        const timetableType = type || 'Regular';

        // Remove existing timetable for same criteria
        await Timetable.deleteMany({
            department,
            teacher,
            year: parseInt(year),
            semester: semesterStr,
            type: timetableType
        });

        // Helper for default times
        const getTimeForPeriod = (p) => {
            const slots = {
                1: { start: '09:00', end: '10:00' },
                2: { start: '10:00', end: '11:00' },
                3: { start: '11:00', end: '12:00' },
                4: { start: '13:00', end: '14:00' },
                5: { start: '14:00', end: '15:00' },
                6: { start: '15:00', end: '16:00' }
            };
            return slots[p] || { start: '00:00', end: '00:00' };
        };

        // Create new timetable entries
        const timetableEntries = schedule.filter(entry => entry.subject || entry.room).map(entry => {
            const period = parseInt(entry.period);
            const defaultTimes = getTimeForPeriod(period);
            
            return {
                department,
                teacher,
                course: (entry.course && entry.course !== '') ? entry.course : null,
                year: parseInt(year),
                semester: semesterStr,
                type: type || 'Regular',
                day: entry.day,
                period: period,
                startTime: entry.startTime || defaultTimes.start,
                endTime: entry.endTime || defaultTimes.end,
                subject: (entry.subject && entry.subject !== '') ? entry.subject : null,
                room: entry.room || '',
                createdBy: req.user._id,
                isActive: true
            };
        });

        const savedTimetable = await Timetable.insertMany(timetableEntries);

        res.json({
            success: true,
            message: 'Timetable saved successfully',
            data: savedTimetable
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

module.exports = {
    getHODTimetable,
    saveHODTimetable
};
