const axios = require('axios');

async function registerUser() {
  try {
    const response = await axios.post('http://localhost:4000/api/auth/register', {
      email: 'user@example.com',
      password: 'password123',
      name: 'Demo User'
    });
    console.log('User registered successfully:', response.data);
  } catch (error) {
    console.error('Error registering user:', error.response?.data || error.message);
  }
}

registerUser();