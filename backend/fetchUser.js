const mongoose = require('mongoose');
const User = require('./models/User');
const FeePayment = require('./models/FeePayment');

mongoose.connect('mongodb://127.0.0.1:27017/icms').then(async () => {
    try {
        const student = await User.findOne({ email: 'lakshmiks@gmail.com' }).populate('degree department course');
        console.log('Student Profile:');
        console.log({
            _id: student._id,
            degree: student.degree?.name,
            degreeId: student.degree?._id,
            department: student.department?.name,
            course: student.course?.name,
            year: student.year,
            semester: student.semester
        });
        const payments = await FeePayment.find({ student: student._id });
        console.log('Fee Payments:', payments.length);
    } catch (e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
});
