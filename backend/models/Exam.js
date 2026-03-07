const mongoose = require('mongoose');
const examSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: false,
        trim: true,
        default: ''
    },
    examType: {
        type: String,
        required: true,
        enum: ['Internal', 'External', 'Midterm', 'Final', 'Practical', 'Viva', 'Assignment', 'Semester Exam', 'Internal Exam']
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
    semester: {
        type: Number,
        required: true,
        min: 1,
        max: 10
    },
    year: {
        type: Number,
        required: true,
        min: 1,
        max: 4
    },
    examDate: {
        type: Date,
        required: true
    },
    startTime: {
        type: String,
        required: true
    },
    endTime: {
        type: String,
        required: true
    },
    duration: {
        type: String,
        required: true
    },
    venue: {
        type: String,
        required: true,
        trim: true
    },
    maxMarks: {
        type: Number,
        required: true,
        min: 1
    },
    passingMarks: {
        type: Number,
        required: true,
        min: 0
    },
    instructions: {
        type: String,
        trim: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
   
    results: [{
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        marksObtained: {
            type: Number,
            min: 0
        },
        grade: {
            type: String,
            enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F']
        },
        status: {
            type: String,
            enum: ['Present', 'Absent', 'Not Evaluated'],
            default: 'Not Evaluated'
        },
        remarks: {
            type: String,
            trim: true
        }
    }],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});


examSchema.index({ department: 1, semester: 1, year: 1 });
examSchema.index({ examDate: 1 });
examSchema.index({ isActive: 1 });

const Exam = mongoose.model('Exam', examSchema);

module.exports = Exam;
