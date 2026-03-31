const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const MONGO_URI = process.env.MONGODB_URI;

async function run() {
    await mongoose.connect(MONGO_URI);
    console.log('Connected');

    const User = mongoose.model('User', new mongoose.Schema({
        role: String,
        degree: mongoose.Schema.Types.ObjectId,
        department: mongoose.Schema.Types.ObjectId,
        course: mongoose.Schema.Types.ObjectId,
        year: Number,
        semester: String,
        status: String
    }), 'users');

    // Exact criteria for Cstudent (from previous output)
    const criteria = {
        role: 'Student',
        degree: '69844ebdaba73808a511723c',
        department: '69844ea7aba73808a5117237',
        course: '69844edfaba73808a5117241',
        year: 1,
        semester: '1', // Simulate frontend input
        status: 'Active'
    };

    console.log('Testing criteria:', criteria);

    // Test individual fields
    const roleCount = await User.countDocuments({ role: criteria.role });
    const degreeCount = await User.countDocuments({ degree: criteria.degree });
    const deptCount = await User.countDocuments({ department: criteria.department });
    const courseCount = await User.countDocuments({ course: criteria.course });
    const yearCount = await User.countDocuments({ year: criteria.year });
    const semesterCount = await User.countDocuments({
        semester: { $in: [criteria.semester, `Semester ${criteria.semester}`, '1'] }
    });
    const statusCount = await User.countDocuments({ status: criteria.status });

    console.log('Individual Counts:');
    console.log('- Role Student:', roleCount);
    console.log('- Degree:', degreeCount);
    console.log('- Dept:', deptCount);
    console.log('- Course:', courseCount);
    console.log('- Year:', yearCount);
    console.log('- Semester:', semesterCount);
    console.log('- Status:', statusCount);

    // Combined count as per controller
    const totalCount = await User.countDocuments({
        role: 'Student',
        degree: criteria.degree,
        department: criteria.department,
        course: criteria.course,
        year: { $in: [Number(criteria.year), criteria.year.toString()] },
        semester: { $in: [criteria.semester, `Semester ${criteria.semester}`, criteria.semester.toString()] },
        status: 'Active'
    });

    console.log('Total Matching Count (Controller Logic):', totalCount);

    // Check if there are any students at all with just some criteria
    const pgDeptCount = await User.countDocuments({
        role: 'Student',
        degree: criteria.degree,
        department: criteria.department,
        status: 'Active'
    });
    console.log('Count for PG and specified Dept (ignoring course/year/sem):', pgDeptCount);

    process.exit(0);
}

run().catch(console.error);
