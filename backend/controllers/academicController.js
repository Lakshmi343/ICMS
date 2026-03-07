const Department = require('../models/Department');
const DegreeType = require('../models/DegreeType');
const Course = require('../models/Course');
const { validationResult } = require('express-validator');

/* -------------------- DEPARTMENTS -------------------- */

// @desc Get all departments
const getDepartments = async (req, res) => {
    try {
        const departments = await Department.find({ status: 'Active' }).sort({ name: 1 });
        res.json({ success: true, data: departments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc Create department
const createDepartment = async (req, res) => {
    try {
        const { name, code, head } = req.body;
        const department = await Department.create({ name, code, head });
        res.status(201).json({ success: true, data: department });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

/* -------------------- DEGREE TYPES -------------------- */

// @desc Get all degree types
const getDegreeTypes = async (req, res) => {
    try {
        const degrees = await DegreeType.find({ status: 'Active' }).sort({ name: 1 });
        res.json({ success: true, data: degrees });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc Create degree type
const createDegreeType = async (req, res) => {
    try {
        const { name, code } = req.body;
        const degree = await DegreeType.create({ name, code });
        res.status(201).json({ success: true, data: degree });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

/* -------------------- COURSES -------------------- */

// @desc Get courses (Optionally filtered by Dept and Degree)
const getCourses = async (req, res) => {
    try {
        const department = req.query.department || req.query.departmentId;
        const degreeType = req.query.degreeType || req.query.degreeId;
        const filter = { status: 'Active' };

        if (department) filter.department = department;
        if (degreeType) filter.degreeType = degreeType;

        const courses = await Course.find(filter)
            .populate('department', 'name code')
            .populate('degreeType', 'name code')
            .sort({ name: 1 });

        res.json({ success: true, data: courses });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc Create course
const createCourse = async (req, res) => {
    try {
        const { name, code, department, degreeType, durationYears } = req.body;

        // Auto-generate year structure if not provided
        // Example: 2 Semesters per year
        const yearStructure = [];
        for (let i = 1; i <= durationYears; i++) {
            yearStructure.push({
                year: i,
                semesters: [`Semester ${i * 2 - 1}`, `Semester ${i * 2}`]
            });
        }

        const course = await Course.create({
            name,
            code,
            department,
            degreeType,
            durationYears,
            yearStructure
        });

        res.status(201).json({ success: true, data: course });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc Get full hierarchy for cascading dropdowns
const getAcademicHierarchy = async (req, res) => {
    try {
        // This is a heavy query, optimized version would be better for scale
        // For now, fetching everything to build tree on frontend is acceptable for small datasets
        // Or we rely on the individual fetch endpoints above (Better for User Flow)
        res.status(501).json({ message: "Use individual endpoints with filters" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

module.exports = {
    getDepartments,
    createDepartment,
    getDegreeTypes,
    createDegreeType,
    getCourses,
    createCourse
};
