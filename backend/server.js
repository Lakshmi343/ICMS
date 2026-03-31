require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');
const academicRoutes = require('./routes/academic');
const notesRoutes = require('./routes/notes');
const feeRoutes = require('./routes/fee');
const hostelRoutes = require('./routes/hostel');
const examRoutes = require('./routes/exams');
const vacancyRoutes = require('./routes/vacancy');
const leaveRoutes = require('./routes/leave');
const announcementRoutes = require('./routes/announcement');
const teacherRoutes = require('./routes/teacher');
const attendanceRoutes = require('./routes/attendance');
const semesterRoutes = require('./routes/semester');
const hodRoutes = require('./routes/hod');
const marksRoutes = require('./routes/marks');


const app = express();


connectDB();


app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/academic', academicRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/fee', feeRoutes);
app.use('/api/hostel', hostelRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/vacancies', vacancyRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/semester', semesterRoutes);
app.use('/api/hod', hodRoutes);
app.use('/api/marks', marksRoutes);


app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'ICMS Backend is running',
    timestamp: new Date().toISOString()
  });
});
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Initialize email service scheduler
const { scheduleDueDateChecks } = require('./services/emailService');
scheduleDueDateChecks();

process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  server.close(() => {
    process.exit(1);
  });
});

module.exports = app;
