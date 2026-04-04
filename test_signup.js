import axios from 'axios';

async function testSignup() {
  try {
    const res = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'farmer'
    });
    console.log('Signup Successful:', res.data);
  } catch (err) {
    console.error('Signup Failed:', err.response?.data || err.message);
  }
}

testSignup();
