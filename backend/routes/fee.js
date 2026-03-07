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
    getFeeStatistics,
    assignFeeToStudent
} = require('../controllers/feePaymentController');

// Fee Structure Routes
router.post('/structure', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts'), createFeeStructure);
router.get('/structures', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts'), getFeeStructures);
router.put('/structure/:id', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts'), updateFeeStructure);
router.delete('/structure/:id', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts'), deleteFeeStructure);
router.post('/generate-payments', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts'), generateFeePayments);

// Fee Payment Routes
router.get('/student/:studentId', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts'), getStudentFeeDetails);
router.get('/my-fees', authMiddleware, getMyFees);
router.post('/payment', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts'), processPayment);
router.get('/payments', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts'), getAllFeePayments);
router.post('/assign-fee', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts'), assignFeeToStudent);
router.get('/statistics', authMiddleware, authorizeRoles('SuperAdmin', 'Accounts'), getFeeStatistics);

module.exports = router;
