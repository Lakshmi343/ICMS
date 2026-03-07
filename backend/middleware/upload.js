const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directories exist
const uploadDir = 'uploads/notes';
const assignmentDir = 'uploads/assignments';
[uploadDir, assignmentDir].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// ── Notes upload (original) ──────────────────────────────────
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const nameWithoutExt = path.basename(file.originalname, ext);
        cb(null, nameWithoutExt + '-' + uniqueSuffix + ext);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/plain',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only PDF, DOC, DOCX, PPT, PPTX, TXT, XLS, XLSX files are allowed.'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// ── Assignment submission upload ─────────────────────────────
const assignmentStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, assignmentDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const nameWithoutExt = path.basename(file.originalname, ext);
        cb(null, nameWithoutExt + '-' + uniqueSuffix + ext);
    }
});

const assignmentFileFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/plain',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'image/jpeg', 'image/png', 'image/jpg',
        'application/zip', 'application/x-zip-compressed'
    ];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('File type not allowed. Accepted: PDF, Word, PPT, Excel, TXT, Images, ZIP'), false);
    }
};

const assignmentUpload = multer({
    storage: assignmentStorage,
    fileFilter: assignmentFileFilter,
    limits: { fileSize: 15 * 1024 * 1024 } // 15MB
});

// ── Student documents upload ─────────────────────────────────
const studentDocDir = 'uploads/student_docs';
if (!fs.existsSync(studentDocDir)) fs.mkdirSync(studentDocDir, { recursive: true });

const studentDocStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, studentDocDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    }
});

const studentDocFilter = (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only PDF and Images (JPG, PNG) are allowed for documents.'), false);
    }
};

const studentDocUpload = multer({
    storage: studentDocStorage,
    fileFilter: studentDocFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

const syllabusDir = 'uploads/syllabus';
[uploadDir, assignmentDir, syllabusDir].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// ... existing code ...
const syllabusUpload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => cb(null, syllabusDir),
        filename: (req, file, cb) => {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
        }
    }),
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (allowedTypes.includes(file.mimetype)) cb(null, true);
        else cb(new Error('Only PDF and Word documents are allowed for syllabus.'), false);
    },
    limits: { fileSize: 10 * 1024 * 1024 }
});

module.exports = upload;
module.exports.assignmentUpload = assignmentUpload;
module.exports.studentDocUpload = studentDocUpload;
module.exports.syllabusUpload = syllabusUpload;

