const express = require('express');
const router = express.Router();
const { authMiddleware, teacherOrHODMiddleware } = require('../middleware/auth');
const { feeStatusCheck } = require('../middleware/feeMiddleware');
const upload = require('../middleware/upload');
const {
    uploadNote,
    getNotes,
    getMyNotes,
    getStudentNotes,
    getNote,
    updateNote,
    deleteNote,
    downloadNote
} = require('../controllers/notesController');
const { debugStudentNotes } = require('../controllers/debugController');
const { checkStudentData } = require('../controllers/studentCheckController');

// Upload note (Teacher/HOD only)
router.post('/upload', [authMiddleware, teacherOrHODMiddleware, upload.single('file')], uploadNote);

// Get all notes with filters (authenticated users)
router.get('/', authMiddleware, getNotes);

// Get notes uploaded by current user (Teacher/HOD)
router.get('/my-notes', [authMiddleware, teacherOrHODMiddleware], getMyNotes);

// Get notes for current student (no fee restriction on viewing)
router.get('/student', authMiddleware, getStudentNotes);

// Debug endpoint for student notes
router.get('/student/debug', authMiddleware, debugStudentNotes);

// Check student data and available notes
router.get('/student/check', authMiddleware, checkStudentData);

// Get single note
router.get('/:id', authMiddleware, getNote);

// Update note metadata (uploader only)
router.put('/:id', authMiddleware, updateNote);

// Delete note (uploader only)
router.delete('/:id', authMiddleware, deleteNote);

// Download note file (all authenticated users)
router.get('/:id/download', authMiddleware, downloadNote);

module.exports = router;
