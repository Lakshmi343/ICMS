const express = require('express');
const router = express.Router();
const { authMiddleware, authorizeRoles } = require('../middleware/auth');

// Fee Structure Controllers
const {
    createFeeStructure,
    getFeeStructures,
    updateFeeStructure,
    deleteFeeStructure,
    generateFeePayments
} = require('../controllers/feeController');

// Fee Payment Controllers
const {
    getStudentFeeDetails,
    getMyFees,
    processPayment,
    getAllFeePayments,
    payFeeOnline,
    createRazorpayOrder,
    getFeeStatistics,
    assignFeeToStudent
} = require('../controllers/feePaymentController');

// Fee Report Controllers
const {
    forwardToHOD,
    forwardToTeachers,
    getReports,
    getReportById
} = require('../controllers/feeReportController');

// Fee Structure Routes
router.post('/structure', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD'), createFeeStructure);
router.get('/structures', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD'), getFeeStructures);
router.put('/structure/:id', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD'), updateFeeStructure);
router.delete('/structure/:id', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD'), deleteFeeStructure);
router.post('/generate-payments', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD'), generateFeePayments);

// Fee Payment Routes
router.get('/student/:studentId', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD'), getStudentFeeDetails);
router.get('/my-fees', authMiddleware, getMyFees);
router.post('/create-order', authMiddleware, createRazorpayOrder);
router.post('/pay-online', authMiddleware, payFeeOnline);
router.post('/payment', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD'), processPayment);
router.get('/payments', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD'), getAllFeePayments);
router.post('/assign-fee', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD'), assignFeeToStudent);
router.get('/statistics', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD'), getFeeStatistics);

// Fee Report Forwarding Routes
router.post('/reports/forward-to-hod', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal'), forwardToHOD);
router.post('/reports/forward-to-teachers', authMiddleware, authorizeRoles('HOD'), forwardToTeachers);
router.get('/reports', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD', 'Teacher'), getReports);
router.get('/reports/:id', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts', 'Principal', 'HOD', 'Teacher'), getReportById);

module.exports = router;
