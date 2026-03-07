const express = require('express');
const { body } = require('express-validator');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const {
    getWeeklyMenu,
    updateMenu,
    getAnnouncements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    getStudentComplaints,
    getAllComplaints,
    createComplaint,
    updateComplaint,
    getDashboardStats,
    getMessMenu,
    updateMessMenu,
    getMessMenuItems,
    createMessMenuItem,
    updateMessMenuItem,
    deleteMessMenuItem,
    getFacilities,
    createFacility,
    updateFacility,
    deleteFacility,
    getFacilityStats,
   
} = require('../controllers/hostelController');

const router = express.Router();


router.get('/menu', getWeeklyMenu);
router.put('/menu/:day', [
    authMiddleware,
    adminMiddleware,
    body('breakfast').notEmpty().withMessage('Breakfast is required'),
    body('lunch').notEmpty().withMessage('Lunch is required'),
    body('dinner').notEmpty().withMessage('Dinner is required')
], updateMenu);


router.get('/announcements', getAnnouncements);
router.post('/announcements', [
    authMiddleware,
    adminMiddleware,
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('message').trim().notEmpty().withMessage('Message is required'),
    body('type').isIn(['General', 'Food', 'Maintenance', 'Emergency', 'Holiday']).withMessage('Invalid type'),
    body('priority').isIn(['Low', 'Medium', 'High', 'Urgent']).withMessage('Invalid priority')
], createAnnouncement);
router.put('/announcements/:id', [
    authMiddleware,
    adminMiddleware,
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('message').optional().trim().notEmpty().withMessage('Message cannot be empty')
], updateAnnouncement);
router.delete('/announcements/:id', [authMiddleware, adminMiddleware], deleteAnnouncement);


router.get('/complaints', authMiddleware, getStudentComplaints);
router.post('/complaints', [
    authMiddleware,
    body('category').isIn(['Food', 'Room', 'Cleanliness', 'Facilities', 'Other']).withMessage('Invalid category'),
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority')
], createComplaint);


router.get('/admin/complaints', [authMiddleware, adminMiddleware], getAllComplaints);
router.put('/complaints/:id', [
    authMiddleware,
    adminMiddleware,
    body('status').isIn(['Pending', 'In Progress', 'Resolved', 'Rejected']).withMessage('Invalid status'),
    body('adminNotes').optional().trim().isLength({ max: 300 }).withMessage('Admin notes too long')
], updateComplaint);


router.get('/dashboard', [authMiddleware, adminMiddleware], getDashboardStats);


router.get('/mess-menu', [authMiddleware, adminMiddleware], getMessMenu);
router.put('/mess-menu', [authMiddleware, adminMiddleware], updateMessMenu);
router.get('/mess-menu-items', [authMiddleware, adminMiddleware], getMessMenuItems);
router.post('/mess-menu-items', [
    authMiddleware,
    adminMiddleware,
    body('name').trim().notEmpty().withMessage('Item name is required'),
    body('category').isIn(['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Beverages', 'Desserts']).withMessage('Invalid category'),
    body('price').isNumeric().withMessage('Price must be a number'),
    body('availableDays').isArray().withMessage('Available days must be an array'),
    body('availableTimeSlots').isArray().withMessage('Time slots must be an array'),
    body('allergens').isArray().withMessage('Allergens must be an array')
], createMessMenuItem);
router.put('/mess-menu-items/:id', [
    authMiddleware,
    adminMiddleware,
    body('available').isBoolean().withMessage('Available must be boolean'),
    body('availableDays').isArray().withMessage('Available days must be an array'),
    body('availableTimeSlots').isArray().withMessage('Time slots must be an array')
], updateMessMenuItem);
router.delete('/mess-menu-items/:id', [authMiddleware, adminMiddleware], deleteMessMenuItem);


router.get('/facilities', [authMiddleware, adminMiddleware], getFacilities);
router.post('/facilities', [
    authMiddleware,
    adminMiddleware,
    body('name').trim().notEmpty().withMessage('Facility name is required'),
    body('type').isIn(['Common Area', 'Study Room', 'Kitchen', 'Bathroom', 'Recreation', 'Sports', 'Medical', 'Other']).withMessage('Invalid type'),
    body('capacity').isNumeric().withMessage('Capacity must be a number'),
    body('location').trim().notEmpty().withMessage('Location is required')
], createFacility);
router.put('/facilities/:id', [
    authMiddleware,
    adminMiddleware,
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('capacity').optional().isNumeric().withMessage('Capacity must be a number'),
    body('location').optional().trim().notEmpty().withMessage('Location cannot be empty')
], updateFacility);
router.delete('/facilities/:id', [authMiddleware, adminMiddleware], deleteFacility);


router.get('/facility-stats', [authMiddleware, adminMiddleware], getFacilityStats);



module.exports = router;
