const runTest = async () => {
  try {
    const res = await fetch('http://127.0.0.1:5000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Test Malik',
        email: `malik_test_${Date.now()}@gmail.com`,
        password: 'password123',
        role: 'candidate'
      })
    });
    
    const data = await res.json();
    console.log('TEST REGISTRATION RESPONSE:');
    console.log('Status:', res.status);
    console.log('Data:', data);
  } catch (err) {
    console.log('TEST REGISTRATION FAILED:', err.message);
  }
};

runTest();
