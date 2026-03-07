const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const {
    createAnnouncement,
    getAnnouncements,
    deleteAnnouncement
} = require('../controllers/announcementController');

router.get('/', authMiddleware, getAnnouncements);
router.post('/', [authMiddleware, adminMiddleware], createAnnouncement);
router.delete('/:id', [authMiddleware, adminMiddleware], deleteAnnouncement);

module.exports = router;
