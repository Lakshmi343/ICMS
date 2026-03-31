const mongoose = require('mongoose');

const feeReportSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: true 
    },
    department: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Department' 
    },
    course: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Course' 
    },
    year: { 
        type: String 
    },
    semester: { 
        type: String 
    },
    status: { 
        type: String 
    },
    excelFileUrl: { 
        type: String 
    },
    forwardedByAdmin: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    },
    forwardedToHOD: { 
        type: Boolean, 
        default: false 
    },
    forwardedByHOD: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    },
    forwardedToTeachers: { 
        type: Boolean, 
        default: false 
    },
    reportData: { 
        type: Array, 
        default: [] 
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }
});

module.exports = mongoose.model('FeeReport', feeReportSchema);
