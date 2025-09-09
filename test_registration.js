const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function testRegistration() {
    try {
        const response = await fetch('http://localhost:3001/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123'
            })
        });
        
        const result = await response.text();
        console.log('Registration result:', result);
        console.log('Status:', response.status);
    } catch (error) {
        console.error('Registration error:', error);
    }
}

testRegistration();
