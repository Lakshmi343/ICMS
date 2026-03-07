// using native node fetch

const seedMenu = async () => {
    try {
        console.log('Logging in as admin...');
        const loginRes = await fetch('http://localhost:5000/api/auth/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@icms.com', password: 'admin123' })
        });
        const loginData = await loginRes.json();

        if (!loginData.success) {
            console.error('Login failed:', loginData);
            process.exit(1);
        }

        const token = loginData.token;
        console.log('Login successful. Updating menu... (Token obtained)');

        const menuData = [
            {
                day: 'Monday',
                breakfast: 'Poha, Jalebi, Tea/Coffee',
                lunch: 'Dal Tadka, Rice, Roti, Aloo Gobi, Salad',
                dinner: 'Paneer Butter Masala, Roti, Rice, Gulab Jamun',
                snacks: 'Samosa, Tea/Coffee'
            },
            {
                day: 'Tuesday',
                breakfast: 'Idli, Sambar, Chutney, Tea/Coffee',
                lunch: 'Rajma, Rice, Roti, Bhindi Masala, Curd',
                dinner: 'Mix Veg, Roti, Dal Fry, Rice, Kheer',
                snacks: 'Veg Patties, Juice'
            },
            {
                day: 'Wednesday',
                breakfast: 'Aloo Paratha, Curd, Pickle, Tea/Coffee',
                lunch: 'Kadhi Pakora, Rice, Roti, Jeera Aloo, Salad',
                dinner: 'Chole, Bhature, Rice, Onion Salad',
                snacks: 'Biscuit, Tea/Coffee'
            },
            {
                day: 'Thursday',
                breakfast: 'Upma, Coconut Chutney, Tea/Coffee',
                lunch: 'Dal Makhani, Rice, Roti, Matar Paneer, Salad',
                dinner: 'Aloo Matar, Roti, Dal, Rice, Rasgulla',
                snacks: 'Bread Pakora, Tea/Coffee'
            },
            {
                day: 'Friday',
                breakfast: 'Puri, Sabzi, Jalebi, Tea/Coffee',
                lunch: 'Dal Fry, Jeera Rice, Roti, Cabbage Peas, Curd',
                dinner: 'Malai Kofta, Roti, Veg Pulao, Gulab Jamun',
                snacks: 'Maggi, Tea/Coffee'
            },
            {
                day: 'Saturday',
                breakfast: 'Masala Dosa, Sambar, Chutney, Tea/Coffee',
                lunch: 'Sambhar, Lemon Rice, Roti, Mix Veg, Papad',
                dinner: 'Pav Bhaji, Tawa Pulao, Onion Salad',
                snacks: 'Bhel Puri, Juice'
            },
            {
                day: 'Sunday',
                breakfast: 'Chole Kulche, Lassi',
                lunch: 'Veg Biryani, Raita, Salan, Salad',
                dinner: 'Dal Tadka, Roti, Jeera Rice, Shahi Paneer, Ice Cream',
                snacks: 'Cutlet, Tea/Coffee'
            }
        ];

        for (const item of menuData) {
            console.log(`Updating menu for ${item.day}...`);
            const updateRes = await fetch(`http://localhost:5000/api/hostel/menu/${item.day}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    breakfast: item.breakfast,
                    lunch: item.lunch,
                    dinner: item.dinner,
                    snacks: item.snacks
                })
            });

            const updateData = await updateRes.json();
            if (!updateData.success) {
                console.error(`Failed to update menu for ${item.day}:`, updateData);
            } else {
                console.log(`Successfully updated ${item.day}.`);
            }
        }

        console.log('Finished updating hostel menu!');
    } catch (err) {
        console.error('Error during menu seeding via API:', err);
    }
};

seedMenu();
