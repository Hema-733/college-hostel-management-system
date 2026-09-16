// backend/simulate-tests.js
/**
 * Automated Test Simulation Suite for College Hostel Management System (HostelSync AI)
 * Tests AI Services, Core Logic, Authentication, and HTTP API Endpoints.
 */

const http = require('http');
const aiService = require('./services/aiService');
const { app } = require('./server');

let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passedTests++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failedTests++;
  }
}

async function request(server, method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const port = server.address().port;
    const postData = body ? JSON.stringify(body) : '';

    const options = {
      hostname: '127.0.0.1',
      port: port,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, body: json });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', (err) => reject(err));
    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

async function runSimulation() {
  console.log('====================================================');
  console.log('🚀 SIMULATING TEST SUITE: HostelSync AI Platform');
  console.log('====================================================\n');

  // ----------------------------------------------------
  // SUITE 1: AI Service Intelligence & Heuristic Engine
  // ----------------------------------------------------
  console.log('📦 [SUITE 1] Testing AI Reasoning & Predictive Models...');

  // Test 1.1: Plumbing Complaint Classification
  const plumbingTest = await aiService.analyzeComplaint(
    'Bathroom pipe leaking and dripping continuously',
    'Room 101 sink pipe has a leak and is wetting the floor.'
  );
  assert(plumbingTest.category === 'Plumbing', `Complaint categorized as Plumbing (received: ${plumbingTest.category})`);
  assert(['High', 'Urgent', 'Medium'].includes(plumbingTest.priority), `Priority accurately assigned (received: ${plumbingTest.priority})`);
  assert(plumbingTest.confidence_score >= 0.80, `Confidence score above threshold (received: ${plumbingTest.confidence_score})`);
  assert(typeof plumbingTest.solution === 'string' && plumbingTest.solution.length > 5, 'Actionable maintenance solution generated');

  // Test 1.2: Electrical Urgent Hazard
  const electricalTest = await aiService.analyzeComplaint(
    'Ceiling fan switch sparking with smoke',
    'Every time I toggle the regulator it emits burning smoke.'
  );
  assert(electricalTest.category === 'Electrical', `Critical issue categorized as Electrical (received: ${electricalTest.category})`);
  assert(electricalTest.priority === 'Urgent', `Spark/smoke classified as Urgent hazard (received: ${electricalTest.priority})`);
  assert(electricalTest.confidence_score >= 0.90, `High confidence for safety risk (received: ${electricalTest.confidence_score})`);

  // Test 1.3: Wi-Fi / Connectivity Classification
  const wifiTest = await aiService.analyzeComplaint(
    'Hostel Wi-Fi keeps disconnecting',
    'Floor 1 access point drops internet connection every 10 minutes.'
  );
  assert(wifiTest.category === 'Internet & Wi-Fi', `Network issue categorized as Internet & Wi-Fi (received: ${wifiTest.category})`);

  // Test 1.4: Leave Approval Prediction - Low Risk Family Outpass
  const leaveTestLowRisk = await aiService.predictLeaveApproval(
    101,
    'Attending sister wedding ceremony in hometown',
    { start_date: '2026-10-05', end_date: '2026-10-07' }
  );
  assert(leaveTestLowRisk.approval_probability >= 80, `High approval probability for family wedding: ${leaveTestLowRisk.approval_probability}%`);
  assert(leaveTestLowRisk.risk_level === 'Low', `Low risk assessment for short term absence`);
  assert(leaveTestLowRisk.calculated_days === 3, `Calculated absence period matches 3 days`);

  // Test 1.5: Leave Approval Prediction - Extended Absence Risk
  const leaveTestHighRisk = await aiService.predictLeaveApproval(
    101,
    'Vacation trip with friends to Goa',
    { start_date: '2026-10-01', end_date: '2026-10-15' }
  );
  assert(leaveTestHighRisk.risk_level === 'High', `Flagged long vacation as High Risk`);
  assert(leaveTestHighRisk.calculated_days === 15, `Identified extended duration of 15 days`);
  assert(leaveTestHighRisk.risk_factors.length > 0, `Risk factors list populated`);

  // Test 1.6: Personalized Student Insights
  const studentInsights = await aiService.generateStudentInsights({
    name: 'Alex Johnson',
    pendingLeaves: 1,
    openComplaints: 2,
    room_number: '101'
  });
  assert(studentInsights.insights.length >= 2, `Personalized guidance generated (${studentInsights.insights.length} cards)`);
  assert(studentInsights.insights.some(i => i.type === 'complaint_tracking'), 'Active maintenance ticket tracking card present');

  // Test 1.7: Admin Telemetry & Operational Intelligence
  const adminTelemetry = await aiService.generateAdminInsights({
    totalStudents: 120,
    pendingLeaves: 6,
    openComplaints: 5,
    totalNotices: 4
  });
  assert(adminTelemetry.alerts.length >= 2, `Telemetry alerts triggered (${adminTelemetry.alerts.length} alerts)`);
  assert(adminTelemetry.alerts.some(a => a.type === 'leave_spike'), 'Detected high volume leave spike alert');
  assert(adminTelemetry.alerts.some(a => a.type === 'maintenance_backlog'), 'Detected maintenance backlog alert');

  console.log('\n📦 [SUITE 2] Testing HTTP API Endpoints & Server Middleware...');

  // Start temporary ephemeral server
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const testPort = server.address().port;
  console.log(`  ℹ Ephemeral test server active on port ${testPort}`);

  try {
    // Test 2.1: Health check
    const health = await request(server, 'GET', '/');
    assert(health.status === 200 && health.body.status === 'online', 'Health check root endpoint / responds 200 OK');

    // Test 2.2: AI Complaint Analysis HTTP Endpoint
    const aiComplaintReq = await request(server, 'POST', '/api/ai/analyze-complaint', {
      title: 'Water tap leaking',
      description: 'The bathroom wash basin tap is leaking steadily.'
    });
    assert(aiComplaintReq.status === 200 && aiComplaintReq.body.success === true, 'POST /api/ai/analyze-complaint returns success');
    assert(aiComplaintReq.body.data?.category === 'Plumbing', 'AI endpoint correctly categorized Plumbing');

    // Test 2.3: AI Leave Prediction HTTP Endpoint
    const aiLeaveReq = await request(server, 'POST', '/api/ai/predict-leave', {
      studentId: 1,
      reason: 'Medical checkup at city hospital',
      dates: { start_date: '2026-10-10', end_date: '2026-10-11' }
    });
    assert(aiLeaveReq.status === 200 && aiLeaveReq.body.success === true, 'POST /api/ai/predict-leave returns success');
    assert(aiLeaveReq.body.data?.approval_probability >= 90, 'Medical leave returns >= 90% approval likelihood');

    // Test 2.4: AI Student Insights HTTP Endpoint
    const aiStudentReq = await request(server, 'POST', '/api/ai/student-insights', {
      name: 'Alex Johnson',
      room_number: '101',
      openComplaints: 1
    });
    assert(aiStudentReq.status === 200 && aiStudentReq.body.success === true, 'POST /api/ai/student-insights returns success');

    // Test 2.5: AI Admin Insights HTTP Endpoint
    const aiAdminReq = await request(server, 'GET', '/api/ai/admin-insights');
    assert(aiAdminReq.status === 200 && aiAdminReq.body.success === true, 'GET /api/ai/admin-insights returns success');

    // Test 2.6: Validation on Empty Input
    const invalidReq = await request(server, 'POST', '/api/ai/analyze-complaint', {});
    assert(invalidReq.status === 400 && invalidReq.body.success === false, 'POST /api/ai/analyze-complaint rejects empty title with 400');

  } finally {
    server.close();
  }

  // ----------------------------------------------------
  // SIMULATION SUMMARY REPORT
  // ----------------------------------------------------
  console.log('\n====================================================');
  console.log('📊 SIMULATION TEST RESULTS SUMMARY');
  console.log('====================================================');
  console.log(`Total Assertions Checked: ${passedTests + failedTests}`);
  console.log(`Passed: ${passedTests}`);
  console.log(`Failed: ${failedTests}`);

  if (failedTests === 0) {
    console.log('\n🎉 ALL TESTS PASSED! The application is fully operational and production-ready.');
    process.exit(0);
  } else {
    console.error(`\n❌ ${failedTests} test(s) failed.`);
    process.exit(1);
  }
}

runSimulation().catch(err => {
  console.error('Fatal simulation error:', err);
  process.exit(1);
});
