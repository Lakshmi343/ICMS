const mongoose = require('mongoose');

const checkDB = async () => {
    mongoose.connect('mongodb+srv://righthumanrhr:wvXpEz3bn7InCjIg@rhrright.sbvvcim.mongodb.net/ICMS?retryWrites=true&w=majority')
        .then(async () => {
            console.log('connected');
            const FeeStructure = require('./backend/models/FeeStructure');
            const FeePayment = require('./backend/models/FeePayment');
            const fs = await FeeStructure.find({});
            console.log("Fee Structures: ", fs.map(f => ({ name: f.name, totalAmount: f.totalAmount, components: f.feeComponents })));
            
            const fp = await FeePayment.find({});
            console.log("Fee Payments: ", fp.map(p => ({ structure: p.feeStructure, totalAmount: p.totalAmount, balanceAmount: p.balanceAmount })));
            
            process.exit(0);
        });
}
checkDB();
