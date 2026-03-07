const fetchUser = async () => {
    try {
        const loginRes = await fetch('http://localhost:5000/api/auth/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@icms.com', password: 'admin123' })
        });
        const loginData = await loginRes.json();
        const token = loginData.token;

        // Find struct
        const structRes = await fetch('http://localhost:5000/api/fee/structures', { headers: { 'Authorization': `Bearer ${token}` } });
        const structData = await structRes.json();
        const structures = structData.feeStructures;
        console.log('Structures count:', structures.length);

        let foundStruct = structures.find(s => s.name === "pg first sem fesss for mca" || s.name === "BCA Year 1 Semester 1");
        if (!foundStruct) foundStruct = structures[0];

        console.log('Generating for structure:', foundStruct._id, foundStruct.name);

        const generateRes = await fetch('http://localhost:5000/api/fee/generate-payments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({
                feeStructureId: foundStruct._id,
                academicYear: foundStruct.academicYear,
                semester: foundStruct.semester
            })
        });
        const generateData = await generateRes.json();
        console.log('Generate Response:', generateData);

        // Fetch payments for lakshmi
        const studRes = await fetch('http://localhost:5000/api/users/role/Student', { headers: { 'Authorization': `Bearer ${token}` } });
        const studData = await studRes.json();
        const lakshmi = studData.users.find(u => u.email === 'lakshmiks@gmail.com');

        console.log('Lakshmi:', lakshmi?._id, lakshmi?.name);

    } catch (err) {
        console.error(err);
    }
};
fetchUser();
