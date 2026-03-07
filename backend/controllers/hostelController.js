const HostelMenu = require('../models/HostelMenu');
const HostelAnnouncement = require('../models/HostelAnnouncement');
const HostelComplaint = require('../models/HostelComplaint');
const HostelFacility = require('../models/HostelFacility');

const MessMenuItem = require('../models/MessMenu');
const User = require('../models/User');

// @desc    Get weekly menu
// @route   GET /api/hostel/menu
// @access  Public
const getWeeklyMenu = async (req, res) => {
    try {
        const menu = await HostelMenu.find({ isActive: true }).sort({ 
            createdAt: -1 
        });
        
        // Get the latest menu for each day
        const weeklyMenu = {};
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        
        days.forEach(day => {
            const dayMenu = menu.find(item => item.day === day);
            weeklyMenu[day] = dayMenu || null;
        });

        res.json({
            success: true,
            data: weeklyMenu
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update menu for a specific day
// @route   PUT /api/hostel/menu/:day
// @access  Private/Admin
const updateMenu = async (req, res) => {
    try {
        const { day } = req.params;
        const { breakfast, lunch, dinner, snacks } = req.body;

        // Validate day
        const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        if (!validDays.includes(day)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid day'
            });
        }

        // Find existing menu or create new
        const menu = await HostelMenu.findOneAndUpdate(
            { day },
            {
                breakfast,
                lunch,
                dinner,
                snacks,
                updatedBy: req.user._id
            },
            { 
                upsert: true, 
                new: true,
                runValidators: true 
            }
        ).populate('updatedBy', 'name email');

        res.json({
            success: true,
            message: `${day} menu updated successfully`,
            data: menu
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get all announcements
// @route   GET /api/hostel/announcements
// @access  Public
const getAnnouncements = async (req, res) => {
    try {
        const announcements = await HostelAnnouncement.find({ 
            isActive: true,
            expiresAt: { $gt: new Date() }
        })
        .populate('postedBy', 'name email')
        .sort({ priority: -1, createdAt: -1 })
        .limit(20);

        res.json({
            success: true,
            data: announcements
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Create announcement
// @route   POST /api/hostel/announcements
// @access  Private/Admin
const createAnnouncement = async (req, res) => {
    try {
        const { title, message, type, priority, expiresAt } = req.body;

        const announcement = await HostelAnnouncement.create({
            title,
            message,
            type,
            priority,
            expiresAt,
            postedBy: req.user._id
        });

        // Populate the postedBy field
        await announcement.populate('postedBy', 'name email');

        res.status(201).json({
            success: true,
            message: 'Announcement created successfully',
            data: announcement
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update announcement
// @route   PUT /api/hostel/announcements/:id
// @access  Private/Admin
const updateAnnouncement = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, message, type, priority, isActive, expiresAt } = req.body;

        const announcement = await HostelAnnouncement.findByIdAndUpdate(
            id,
            {
                title,
                message,
                type,
                priority,
                isActive,
                expiresAt
            },
            { new: true, runValidators: true }
        ).populate('postedBy', 'name email');

        if (!announcement) {
            return res.status(404).json({
                success: false,
                message: 'Announcement not found'
            });
        }

        res.json({
            success: true,
            message: 'Announcement updated successfully',
            data: announcement
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete announcement
// @route   DELETE /api/hostel/announcements/:id
// @access  Private/Admin
const deleteAnnouncement = async (req, res) => {
    try {
        const { id } = req.params;

        const announcement = await HostelAnnouncement.findByIdAndDelete(id);

        if (!announcement) {
            return res.status(404).json({
                success: false,
                message: 'Announcement not found'
            });
        }

        res.json({
            success: true,
            message: 'Announcement deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get student complaints
// @route   GET /api/hostel/complaints
// @access  Private/Student
const getStudentComplaints = async (req, res) => {
    try {
        const complaints = await HostelComplaint.find({ student: req.user._id })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: complaints
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get all complaints (Admin)
// @route   GET /api/hostel/admin/complaints
// @access  Private/Admin
const getAllComplaints = async (req, res) => {
    try {
        const { status, category, priority } = req.query;
        
        // Build filter
        const filter = {};
        if (status) filter.status = status;
        if (category) filter.category = category;
        if (priority) filter.priority = priority;

        const complaints = await HostelComplaint.find(filter)
            .populate('student', 'name email roomNumber')
            .populate('resolvedBy', 'name email')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: complaints
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Create complaint
// @route   POST /api/hostel/complaints
// @access  Private/Student
const createComplaint = async (req, res) => {
    try {
        const { category, title, description, roomNumber, priority } = req.body;

        // Get student's room number if not provided
        let studentRoomNumber = roomNumber;
        if (!studentRoomNumber) {
            const student = await User.findById(req.user._id);
            studentRoomNumber = student?.roomNumber || 'N/A';
        }

        const complaint = await HostelComplaint.create({
            student: req.user._id,
            category,
            title,
            description,
            roomNumber: studentRoomNumber,
            priority
        });

        res.status(201).json({
            success: true,
            message: 'Complaint registered successfully',
            data: complaint
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update complaint status (Admin)
// @route   PUT /api/hostel/complaints/:id
// @access  Private/Admin
const updateComplaint = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, adminNotes } = req.body;

        const updateData = {
            status,
            adminNotes
        };

        // Add resolution details if status is 'Resolved'
        if (status === 'Resolved') {
            updateData.resolvedAt = new Date();
            updateData.resolvedBy = req.user._id;
        }

        const complaint = await HostelComplaint.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).populate('student', 'name email')
         .populate('resolvedBy', 'name email');

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        res.json({
            success: true,
            message: 'Complaint updated successfully',
            data: complaint
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get dashboard statistics
// @route   GET /api/hostel/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
    try {
        const stats = await HostelComplaint.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const categoryStats = await HostelComplaint.aggregate([
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 }
                }
            }
        ]);

        const totalComplaints = await HostelComplaint.countDocuments();
        const activeAnnouncements = await HostelAnnouncement.countDocuments({ 
            isActive: true,
            expiresAt: { $gt: new Date() }
        });

        res.json({
            success: true,
            data: {
                totalComplaints,
                activeAnnouncements,
                statusStats: stats,
                categoryStats
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get mess menu
// @route   GET /api/hostel/mess-menu
// @access  Private/Admin
const getMessMenu = async (req, res) => {
    try {
        const { category, available } = req.query;
        
        // Build filter
        const filter = { isActive: true };
        if (category) filter.category = category;
        if (available === 'true') filter.available = true;
        if (available === 'false') filter.available = false;

        const messMenu = await MessMenuItem.find(filter)
            .sort({ category: 1, name: 1 });

        res.json({
            success: true,
            data: messMenu
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update mess menu
// @route   PUT /api/hostel/mess-menu
// @access  Private/Admin
const updateMessMenu = async (req, res) => {
    try {
        const { items } = req.body; // Array of menu items with availability

        // Update multiple items
        const updatePromises = items.map(item => 
            MessMenuItem.findByIdAndUpdate(item.id, {
                available: item.available,
                availableDays: item.availableDays,
                availableTimeSlots: item.availableTimeSlots
            })
        );

        await Promise.all(updatePromises);

        res.json({
            success: true,
            message: 'Mess menu updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get mess menu items
// @route   GET /api/hostel/mess-menu-items
// @access  Private/Admin
const getMessMenuItems = async (req, res) => {
    try {
        const { category, page = 1, limit = 50 } = req.query;
        
        const filter = { isActive: true };
        if (category) filter.category = category;

        const skip = (page - 1) * limit;
        
        const items = await MessMenuItem.find(filter)
            .sort({ name: 1 })
            .skip(skip)
            .limit(limit);

        const total = await MessMenuItem.countDocuments(filter);

        res.json({
            success: true,
            data: items,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Create mess menu item
// @route   POST /api/hostel/mess-menu-items
// @access  Private/Admin
const createMessMenuItem = async (req, res) => {
    try {
        const {
            name,
            category,
            description,
            price,
            availableDays,
            availableTimeSlots,
            allergens,
            nutritionalInfo,
            image
        } = req.body;

        const menuItem = await MessMenuItem.create({
            name,
            category,
            description,
            price,
            availableDays,
            availableTimeSlots,
            allergens,
            nutritionalInfo,
            image,
            addedBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: 'Mess menu item created successfully',
            data: menuItem
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update mess menu item
// @route   PUT /api/hostel/mess-menu-items/:id
// @access  Private/Admin
const updateMessMenuItem = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        const menuItem = await MessMenuItem.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: 'Mess menu item not found'
            });
        }

        res.json({
            success: true,
            message: 'Mess menu item updated successfully',
            data: menuItem
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete mess menu item
// @route   DELETE /api/hostel/mess-menu-items/:id
// @access  Private/Admin
const deleteMessMenuItem = async (req, res) => {
    try {
        const { id } = req.params;

        const menuItem = await MessMenuItem.findByIdAndDelete(id);

        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: 'Mess menu item not found'
            });
        }

        res.json({
            success: true,
            message: 'Mess menu item deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get facilities
// @route   GET /api/hostel/facilities
// @access  Private/Admin
const getFacilities = async (req, res) => {
    try {
        const { type, status, page = 1, limit = 50 } = req.query;
        
        const filter = { isActive: true };
        if (type) filter.type = type;
        if (status) filter.maintenanceStatus = status;

        const skip = (page - 1) * limit;
        
        const facilities = await HostelFacility.find(filter)
            .sort({ name: 1 })
            .skip(skip)
            .limit(limit);

        const total = await HostelFacility.countDocuments(filter);

        res.json({
            success: true,
            data: facilities,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Create facility
// @route   POST /api/hostel/facilities
// @access  Private/Admin
const createFacility = async (req, res) => {
    try {
        const {
            name,
            type,
            description,
            location,
            capacity,
            images,
            rules
        } = req.body;

        const facility = await HostelFacility.create({
            name,
            type,
            description,
            location,
            capacity,
            images,
            rules,
            addedBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: 'Facility created successfully',
            data: facility
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update facility
// @route   PUT /api/hostel/facilities/:id
// @access  Private/Admin
const updateFacility = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        const facility = await HostelFacility.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!facility) {
            return res.status(404).json({
                success: false,
                message: 'Facility not found'
            });
        }

        res.json({
            success: true,
            message: 'Facility updated successfully',
            data: facility
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete facility
// @route   DELETE /api/hostel/facilities/:id
// @access  Private/Admin
const deleteFacility = async (req, res) => {
    try {
        const { id } = req.params;

        const facility = await HostelFacility.findByIdAndDelete(id);

        if (!facility) {
            return res.status(404).json({
                success: false,
                message: 'Facility not found'
            });
        }

        res.json({
            success: true,
            message: 'Facility deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get facility statistics
// @route   GET /api/hostel/facility-stats
// @access  Private/Admin
const getFacilityStats = async (req, res) => {
    try {
        const stats = await HostelFacility.aggregate([
            {
                $group: {
                    _id: '$type',
                    count: { $sum: 1 }
                }
            }
        ]);

        const maintenanceStats = await HostelFacility.aggregate([
            {
                $group: {
                    _id: '$maintenanceStatus',
                    count: { $sum: 1 }
                }
            }
        ]);

        const totalFacilities = await HostelFacility.countDocuments({ isActive: true });

        res.json({
            success: true,
            data: {
                totalFacilities,
                typeStats: stats,
                maintenanceStats
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get rooms
// @route   GET /api/hostel/rooms
// @access  Private/Admin

module.exports = {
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
    // Mess Menu Functions
    getMessMenu,
    updateMessMenu,
    getMessMenuItems,
    createMessMenuItem,
    updateMessMenuItem,
    deleteMessMenuItem,
    // Facility Functions
    getFacilities,
    createFacility,
    updateFacility,
    deleteFacility,
    getFacilityStats,
   
};
