require('dotenv').config();
const mongoose = require('mongoose');

async function run() {
    await mongoose.connect(process.env.MONGODB_URI);
    const fp = await mongoose.connection.collection('feepayments').find().toArray();
    const fs = await mongoose.connection.collection('feestructures').find().toArray();
    const fsIds = new Set(fs.map(f => f._id.toString()));
    const orphans = fp.filter(p => !fsIds.has(p.feeStructure.toString()));
    console.log('Orphans:', orphans.length);
    if (orphans.length) {
        console.log(orphans[0]);
        await mongoose.connection.collection('feepayments').deleteMany({ _id: { $in: orphans.map(o => o._id) } });
        console.log('Deleted orphaned fees');
    }
    process.exit(0);
}
run();
