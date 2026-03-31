const FeeReport = require('../models/FeeReport');
const Department = require('../models/Department');

// Forward report from Admin to HOD
const forwardToHOD = async (req, res) => {
    try {
        const { title, department, course, year, semester, status, reportData, excelFileUrl } = req.body;

        if (!title || !reportData || reportData.length === 0) {
            return res.status(400).json({ success: false, message: 'Title and non-empty report data are required' });
        }

        const newReport = await FeeReport.create({
            title,
            department: department || null,
            course: course || null,
            year: year || null,
            semester: semester || null,
            status: status || 'All',
            excelFileUrl: excelFileUrl || null,
            forwardedByAdmin: req.user._id,
            forwardedToHOD: true,
            reportData
        });

        res.status(201).json({
            success: true,
            message: 'Report forwarded to HOD successfully',
            report: newReport
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

// Forward report from HOD to Teachers
const forwardToTeachers = async (req, res) => {
    try {
        const { reportId } = req.body;

        const report = await FeeReport.findById(reportId);
        if (!report) {
            return res.status(404).json({ success: false, message: 'Report not found' });
        }

        report.forwardedToTeachers = true;
        report.forwardedByHOD = req.user._id;
        await report.save();

        res.status(200).json({
            success: true,
            message: 'Report forwarded to Teachers successfully',
            report
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

// Get shared reports
const getReports = async (req, res) => {
    try {
        const role = req.user.role;
        const query = {};

        if (role === 'HOD') {
            query.$or = [{ department: req.user.department }, { department: null }];
            query.forwardedToHOD = true; 
        } else if (role === 'Teacher') {
            query.$or = [{ department: req.user.department }, { department: null }];
            query.forwardedToTeachers = true;
        }

        const reports = await FeeReport.find(query)
            .populate('forwardedByAdmin', 'name')
            .populate('forwardedByHOD', 'name')
            .populate('department', 'name')
            .populate('course', 'name')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, reports });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

// Get single report
const getReportById = async (req, res) => {
    try {
        const report = await FeeReport.findById(req.params.id)
            .populate('department', 'name')
            .populate('course', 'name');

        if (!report) {
            return res.status(404).json({ success: false, message: 'Report not found' });
        }
        res.status(200).json({ success: true, report });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

module.exports = {
    forwardToHOD,
    forwardToTeachers,
    getReports,
    getReportById
};
