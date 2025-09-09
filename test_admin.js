const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function testAdminEndpoints() {
    try {
        // First, login as admin to get a token
        console.log('Logging in as admin...');
        const loginResponse = await fetch('http://localhost:3000/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: 'admin@example.com',
                password: 'adminpassword',
                role: 'admin'
            })
        });

        if (!loginResponse.ok) {
            console.log('Admin login failed. Please create an admin user first.');
            console.log('Status:', loginResponse.status);
            const error = await loginResponse.text();
            console.log('Error:', error);
            return;
        }

        const loginData = await loginResponse.json();
        const token = loginData.token;
        console.log('Admin login successful! Token:', token.substring(0, 50) + '...');

        // Test dashboard stats endpoint
        console.log('\nTesting dashboard stats endpoint...');
        const statsResponse = await fetch('http://localhost:3000/api/admin/dashboard/stats', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (statsResponse.ok) {
            const statsData = await statsResponse.json();
            console.log('Dashboard stats:', statsData);
        } else {
            console.log('Failed to get dashboard stats. Status:', statsResponse.status);
        }

        // Test recent appointments endpoint
        console.log('\nTesting recent appointments endpoint...');
        const appointmentsResponse = await fetch('http://localhost:3000/api/admin/appointments/recent', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (appointmentsResponse.ok) {
            const appointmentsData = await appointmentsResponse.json();
            console.log('Recent appointments:', appointmentsData);
        } else {
            console.log('Failed to get appointments. Status:', appointmentsResponse.status);
        }

        // Test users endpoint
        console.log('\nTesting users endpoint...');
        const usersResponse = await fetch('http://localhost:3000/api/admin/users', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (usersResponse.ok) {
            const usersData = await usersResponse.json();
            console.log('Users data received. Total users:', usersData.totalUsers);
        } else {
            console.log('Failed to get users. Status:', usersResponse.status);
        }

    } catch (error) {
        console.error('Error testing admin endpoints:', error);
    }
}

testAdminEndpoints();
