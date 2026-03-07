const mongoose = require('mongoose');

const attendanceRecordSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['Present', 'Absent', 'Late', 'Excused'],
        required: true,
        default: 'Absent'
    },
    remarks: {
        type: String,
        default: ''
    }
});

const attendanceSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: [true, 'Date is required']
    },
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
        required: [true, 'Subject is required']
    },
    period: {
        type: Number,
        enum: [1, 2, 3, 4, 5, 6],
        required: [true, 'Period is required']
    },
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    year: {
        type: Number,
        required: true,
        min: 1,
        max: 4
    },
    semester: {
        type: String,
        required: true
    },
    markedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    records: [attendanceRecordSchema]
}, {
    timestamps: true
});

// Unique index for a specific class session (Date, Subject, Period)
attendanceSchema.index({ date: 1, subject: 1, period: 1 }, { unique: true });

// Helper indices for searching
attendanceSchema.index({ department: 1, course: 1, year: 1 });
attendanceSchema.index({ markedBy: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
