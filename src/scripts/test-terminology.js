// Test employee terminology update
console.log('🧪 Testing Employee Terminology Update\n');

// Test 1: Login with HR
console.log('Test 1: Login with HR employee');
fetch('http://localhost:3001/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'hr@test.com', password: 'hr123' })
})
    .then(res => res.json())
    .then(data => {
        if (data.employee) {
            console.log('✅ Response uses "employee" key:', data.employee.name);
            console.log('✅ Message:', data.message);
        } else if (data.user) {
            console.log('❌ Still using "user" key');
        }

        // Check JWT payload
        const payload = JSON.parse(atob(data.token.split('.')[1]));
        if (payload.employeeId) {
            console.log('✅ JWT contains "employeeId":', payload.employeeId);
        } else if (payload.userId) {
            console.log('❌ JWT still contains "userId"');
        }
        console.log();
    })
    .catch(err => console.error('❌ Error:', err.message));

// Wait a bit then test registration
setTimeout(() => {
    console.log('Test 2: Register new employee');
    fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: 'Test Employee',
            email: 'test' + Date.now() + '@test.com',
            password: 'test123',
            role: 'USER'
        })
    })
        .then(res => res.json())
        .then(data => {
            if (data.employee) {
                console.log('✅ Response uses "employee" key');
                console.log('✅ Message:', data.message);
            } else if (data.user) {
                console.log('❌ Still using "user" key');
            }
        })
        .catch(err => console.error('❌ Error:', err.message));
}, 2000);
