const Vacancy = require('../models/Vacancy');

// Create a new vacancy
exports.createVacancy = async (req, res) => {
    try {
        const { title, company, location, jobType, description, requirements, salaryRange, eligibility, deadline, applyLink } = req.body;

        const newVacancy = new Vacancy({
            title,
            company,
            location,
            jobType,
            description,
            requirements,
            salaryRange,
            eligibility,
            deadline,
            applyLink,
            postedBy: req.user._id
        });

        await newVacancy.save();
        res.status(201).json({ success: true, message: 'Vacancy posted successfully', data: newVacancy });
    } catch (error) {
        console.error('Error creating vacancy:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// Get all vacancies with filters
exports.getVacancies = async (req, res) => {
    try {
        const { isActive } = req.query;
        let query = {};

        if (isActive !== undefined) {
            query.isActive = isActive === 'true';
        }

        const vacancies = await Vacancy.find(query).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: vacancies });
    } catch (error) {
        console.error('Error fetching vacancies:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// Get single vacancy
exports.getVacancyById = async (req, res) => {
    try {
        const vacancy = await Vacancy.findById(req.params.id);
        if (!vacancy) {
            return res.status(404).json({ success: false, message: 'Vacancy not found' });
        }
        res.status(200).json({ success: true, data: vacancy });
    } catch (error) {
        console.error('Error fetching vacancy:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// Update vacancy
exports.updateVacancy = async (req, res) => {
    try {
        const vacancy = await Vacancy.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!vacancy) {
            return res.status(404).json({ success: false, message: 'Vacancy not found' });
        }
        res.status(200).json({ success: true, message: 'Vacancy updated successfully', data: vacancy });
    } catch (error) {
        console.error('Error updating vacancy:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// Delete vacancy
exports.deleteVacancy = async (req, res) => {
    try {
        const vacancy = await Vacancy.findByIdAndDelete(req.params.id);
        if (!vacancy) {
            return res.status(404).json({ success: false, message: 'Vacancy not found' });
        }
        res.status(200).json({ success: true, message: 'Vacancy deleted successfully' });
    } catch (error) {
        console.error('Error deleting vacancy:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};
