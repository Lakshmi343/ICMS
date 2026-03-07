const fetchUser = async () => {
    try {
        const loginRes = await fetch('http://localhost:5000/api/auth/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@icms.com', password: 'admin123' })
        });
        const loginData = await loginRes.json();
        const token = loginData.token;

        const usersRes = await fetch('http://localhost:5000/api/users/role/Student', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const usersData = await usersRes.json();

        const lakshmi = usersData.users.find(u => u.email === 'lakshmiks@gmail.com');
        console.log('Lakshmi data:', JSON.stringify({
            degree: lakshmi.degree,
            department: lakshmi.department,
            course: lakshmi.course,
            year: lakshmi.year,
            semester: lakshmi.semester
        }, null, 2));

        const countRes = await fetch('http://localhost:5000/api/admin/students/count', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({
                degreeType: lakshmi.degree?._id || lakshmi.degree,
                department: lakshmi.department?._id || lakshmi.department,
                course: lakshmi.course?._id || lakshmi.course,
                year: lakshmi.year,
                semester: lakshmi.semester
            })
        });
        console.log('Count match:', await countRes.json());

        // Let's also check with string semester from the form
        const countResForm = await fetch('http://localhost:5000/api/admin/students/count', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({
                degreeType: lakshmi.degree?._id || lakshmi.degree,
                department: lakshmi.department?._id || lakshmi.department,
                course: lakshmi.course?._id || lakshmi.course,
                year: 1,
                semester: "1"
            })
        });
        console.log('Count match from form:', await countResForm.json());

    } catch (err) {
        console.error(err);
    }
};
fetchUser();
