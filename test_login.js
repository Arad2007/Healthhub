const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function testLogin() {
    try {
        // Test user registration
        console.log('Testing user registration...');
        const registerResponse = await fetch('http://localhost:3000/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: 'Test Patient',
                email: 'patient@example.com',
                password: 'testpassword',
                role: 'patient'
            })
        });

        if (registerResponse.ok) {
            console.log('User registered successfully');
        } else {
            const error = await registerResponse.text();
            console.log('Registration failed:', error);
        }

        // Test user login
        console.log('\nTesting user login...');
        const loginResponse = await fetch('http://localhost:3000/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: 'patient@example.com',
                password: 'testpassword'
            })
        });

        if (loginResponse.ok) {
            const loginData = await loginResponse.json();
            console.log('Login successful! Token:', loginData.token.substring(0, 50) + '...');
        } else {
            const error = await loginResponse.text();
            console.log('Login failed:', error);
        }

    } catch (error) {
        console.error('Error testing login:', error);
    }
}

testLogin();
