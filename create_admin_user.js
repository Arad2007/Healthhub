const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function createAdminUser() {
    try {
        console.log('Creating admin user...');
        const response = await fetch('http://localhost:3001/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: 'Admin User',
                email: 'admin@example.com',
                password: 'adminpassword',
                role: 'admin'
            })
        });
        
        const result = await response.text();
        console.log('Registration result:', result);
        console.log('Status:', response.status);
        
        if (response.ok) {
            console.log('Admin user created successfully!');
            console.log('Email: admin@example.com');
            console.log('Password: adminpassword');
        }
    } catch (error) {
        console.error('Error creating admin user:', error);
    }
}

createAdminUser();
