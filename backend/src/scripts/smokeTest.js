process.env.DEMO_MODE = 'true';
require('dotenv').config();
const app = require('../app');
const http = require('http');
const dbService = require('../services/demoDatabaseService');
const { initDemoData } = require('./seedDatabase');

async function runSmokeTests() {
  console.log('==================================================');
  console.log('🚀 CAREERPILOT AI - SMOKE TESTS');
  console.log('==================================================\n');

  // Force DEMO_MODE=true for testing
  process.env.DEMO_MODE = 'true';

  // Initialize demo data in memory
  await initDemoData();

  // Start temporary server on free port
  const PORT = 5001;
  const server = app.listen(PORT);
  const BASE_URL = `http://localhost:${PORT}/api/v1`;

  let userToken = '';
  let sampleOppId = '';

  const results = [];

  const recordResult = (name, passed, detail = '') => {
    results.push({ name, passed, detail });
    if (passed) {
      console.log(`✅ PASSED: ${name} ${detail ? `(${detail})` : ''}`);
    } else {
      console.log(`❌ FAILED: ${name} ${detail ? `- ${detail}` : ''}`);
    }
  };

  try {
    // 1. Health check
    const healthRes = await fetch(`${BASE_URL}/health`);
    const healthData = await healthRes.json();
    recordResult('Health Endpoint', healthRes.ok && healthData.success, `Mode: ${healthData.demoMode ? 'demo' : 'database'}`);

    // 2. Demo User Login
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'demo@careerpilot.demo', password: 'DemoUser123!' })
    });
    const loginData = await loginRes.json();
    if (loginRes.ok && loginData.data?.token) {
      userToken = loginData.data.token;
      recordResult('Demo User Login', true, `Token received for ${loginData.data.user.email}`);
    } else {
      recordResult('Demo User Login', false, loginData.message || 'No token returned');
    }

    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${userToken}`
    };

    // 3. Opportunities List
    const oppsRes = await fetch(`${BASE_URL}/opportunities?limit=100`);
    const oppsData = await oppsRes.json();
    if (oppsRes.ok && Array.isArray(oppsData.data) && oppsData.data.length >= 24) {
      sampleOppId = oppsData.data[0]._id || oppsData.data[0].id;
      recordResult('Opportunities Endpoint', true, `Returned ${oppsData.data.length} opportunities`);
    } else {
      recordResult('Opportunities Endpoint', false, `Expected >= 24 opps, got ${oppsData.data?.length}`);
    }

    // 4. Profile Me
    const profileRes = await fetch(`${BASE_URL}/profile/me`, { headers: authHeaders });
    const profileData = await profileRes.json();
    recordResult('Profile Me Endpoint', profileRes.ok && profileData.success, `Completion: ${profileData.data?.profileCompletion}%`);

    // 5. Recommendation Generation
    const recRes = await fetch(`${BASE_URL}/recommendations/generate`, {
      method: 'POST',
      headers: authHeaders
    });
    const recData = await recRes.json();
    recordResult('Recommendation Generation', recRes.ok && Array.isArray(recData.data), `Generated ${recData.data?.length} recommendations`);

    // 6. Application Creation
    const appRes = await fetch(`${BASE_URL}/applications`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ opportunityId: sampleOppId, status: 'Saved', notes: 'Smoke test application' })
    });
    const appData = await appRes.json();
    recordResult('Application Creation', appRes.ok || appData.message?.includes('already exists'), appData.message || 'Created successfully');

    // 7. Dashboard Endpoint
    const dashRes = await fetch(`${BASE_URL}/dashboard`, { headers: authHeaders });
    const dashData = await dashRes.json();
    recordResult('Dashboard Endpoint', dashRes.ok && dashData.success, `Total Applications: ${dashData.data?.totalApplications}`);

    // 8. Resume Analysis
    const resumeRes = await fetch(`${BASE_URL}/resume/analyze`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        resumeText: "Experienced Software Engineer with 3 years in React, Node.js, and Python. Education: BS Computer Science. Skills: JavaScript, Python, SQL.",
        targetRole: "Full Stack Engineer"
      })
    });
    const resumeData = await resumeRes.json();
    recordResult('Resume Analysis (Local Engine)', resumeRes.ok && resumeData.data?.overallScore != null, `Overall Score: ${resumeData.data?.overallScore}/100`);

    // 9. Notification Simulation
    const notifRes = await fetch(`${BASE_URL}/notifications/test`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        channel: 'email',
        recipient: 'demo@careerpilot.demo',
        subject: 'Smoke Test Reminder',
        message: 'This is a test notification.'
      })
    });
    const notifData = await notifRes.json();
    recordResult('Notification Simulation', notifRes.ok && notifData.success, notifData.message);

    console.log('\n==================================================');
    const allPassed = results.every(r => r.passed);
    if (allPassed) {
      console.log('🎉 ALL 9 SMOKE TESTS PASSED SUCCESSFULLY!');
      console.log('==================================================\n');
      server.close(() => process.exit(0));
    } else {
      console.log('❌ SOME SMOKE TESTS FAILED');
      console.log('==================================================\n');
      server.close(() => process.exit(1));
    }

  } catch (error) {
    console.error(`\n❌ Smoke Test Exception: ${error.message}`);
    server.close(() => process.exit(1));
  }
}

runSmokeTests();
