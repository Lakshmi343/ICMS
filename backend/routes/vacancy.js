const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const {
    createVacancy,
    getVacancies,
    getVacancyById,
    updateVacancy,
    deleteVacancy
} = require('../controllers/vacancyController');

// Public or Student routes (viewing)
router.get('/', authMiddleware, getVacancies);
router.get('/:id', authMiddleware, getVacancyById);

// Admin routes (management)
router.post('/', [authMiddleware, adminMiddleware], createVacancy);
router.put('/:id', [authMiddleware, adminMiddleware], updateVacancy);
router.delete('/:id', [authMiddleware, adminMiddleware], deleteVacancy);

module.exports = router;
