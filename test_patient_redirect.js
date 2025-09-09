// Test script to verify patient.html redirects when not authenticated
console.log('Testing patient.html authentication redirect...');

// Clear any existing authentication
localStorage.removeItem('authToken');
localStorage.removeItem('userRole');
localStorage.removeItem('userEmail');

console.log('Cleared localStorage authentication data');
console.log('If you open patient.html in a browser, it should redirect to login.html');
console.log('To test successful login:');
console.log('1. Open login.html in browser');
console.log('2. Use email: johndoe@example.com');
console.log('3. Use password: password123');
console.log('4. Select "Patient" role');
console.log('5. You should be redirected to patient.html with your email displayed');
