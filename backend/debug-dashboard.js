async function debugDashboard() {
  try {
    // 1. Login
    console.log('Logging in...');
    const loginRes = await fetch('http://localhost:3000/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin',
        password: 'Admin@123'
      })
    });
    
    const loginData = await loginRes.json();
    if (!loginRes.ok) throw new Error(JSON.stringify(loginData));
    
    const token = loginData.data.accessToken;
    console.log('Login successful. Token:', token.substring(0, 20) + '...');
    
    // 2. Get Dashboard
    console.log('Fetching dashboard...');
    const dashboardRes = await fetch('http://localhost:3000/api/v1/analytics/dashboard', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const dashboardData = await dashboardRes.json();
    
    if (dashboardRes.ok) {
      console.log('Dashboard fetch successful!');
      console.log('Data keys:', Object.keys(dashboardData.data));
    } else {
      console.error('Dashboard fetch failed:');
      console.error('Status:', dashboardRes.status);
      console.error('Data:', JSON.stringify(dashboardData, null, 2));
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

debugDashboard();
