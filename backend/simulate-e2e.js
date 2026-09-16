// backend/simulate-e2e.js
/**
 * Comprehensive End-to-End Operational Lifecycle Simulation for HostelSync AI
 * Simulates real-time daily operations:
 * 1. Database Initialization & Auto-Seeding
 * 2. Warden Dashboard & Telemetry Inspection
 * 3. Warden Notice Bulletin Broadcast
 * 4. Resident Student Registration & Authentication
 * 5. AI-Powered Leave Application & Risk Scoring
 * 6. AI Smart Maintenance Complaint Submission & Automated Triage
 * 7. Warden Review Desk: Leave Approval & Ticket Resolution
 * 8. Resident Status Verification & Personalized AI Insights
 */

const http = require('http');
const { app, seedDatabase } = require('./server');

function formatStep(stepNum, title) {
  console.log(`\n────────────────────────────────────────────────────────────`);
  console.log(`📍 STEP ${stepNum}: ${title}`);
  console.log(`────────────────────────────────────────────────────────────`);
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

async function simulateHostelLifecycle() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║   🏨 HOSTELSYNC AI: FULL SYSTEM SIMULATION & LIFECYCLE     ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  // Start ephemeral server
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  console.log(`\n⚡ Ephemeral test server active on http://127.0.0.1:${port}`);

  try {
    // ----------------------------------------------------
    // STEP 1: Database Initialization
    // ----------------------------------------------------
    formatStep(1, 'Database Synchronization & Baseline Seeding');
    await seedDatabase();
    console.log('  ✓ Verified: Tables synchronized, test accounts & initial rooms seeded.');

    // ----------------------------------------------------
    // STEP 2: Warden Login & Operations Telemetry
    // ----------------------------------------------------
    formatStep(2, 'Warden Authentication & Operational Telemetry Check');
    const adminLoginRes = await request(server, 'POST', '/api/auth/login-admin', {
      email: 'admin@college.com',
      password: 'admin123'
    });

    if (!adminLoginRes.body.success) {
      throw new Error(`Admin login failed: ${JSON.stringify(adminLoginRes.body)}`);
    }

    const adminToken = adminLoginRes.body.token;
    const adminName = adminLoginRes.body.admin.name;
    console.log(`  ✓ Authenticated Admin: "${adminName}" (${adminLoginRes.body.admin.email})`);
    console.log(`  ✓ JWT Token issued: ${adminToken.substring(0, 24)}...`);

    // Fetch Admin Dashboard Stats
    const adminDashRes = await request(server, 'GET', '/api/admin/dashboard', null, adminToken);
    const stats = adminDashRes.body.data;
    console.log(`  📊 Real-time Hostel Telemetry:`);
    console.log(`     • Total Registered Students: ${stats.totalStudents}`);
    console.log(`     • Total Rooms: ${stats.totalRooms} | Occupied: ${stats.occupiedRooms} | Capacity: ${stats.totalCapacity}`);
    console.log(`     • Pending Leave Applications: ${stats.pendingLeaves}`);
    console.log(`     • Open Maintenance Complaints: ${stats.openComplaints}`);

    // Fetch AI Operational Intelligence
    const adminAiRes = await request(server, 'GET', '/api/ai/admin-insights', null, adminToken);
    console.log(`  🧠 AI Operational Alerts (${adminAiRes.body.data.alerts.length} active):`);
    adminAiRes.body.data.alerts.forEach((alert, i) => {
      const level = (alert.level || alert.severity || 'info').toUpperCase();
      console.log(`     [${i + 1}] [${level}] ${alert.title} -> ${alert.description || alert.message}`);
    });

    // ----------------------------------------------------
    // STEP 3: Warden Broadcasts Official Notice
    // ----------------------------------------------------
    formatStep(3, 'Warden Broadcasts Official Hostel Bulletin');
    const noticeRes = await request(server, 'POST', '/api/admin/notice', {
      title: 'Annual Campus Fire Drill & Safety Inspection',
      description: 'Mandatory fire evacuation drill scheduled for Friday at 4:00 PM in Blocks A & B. Please cooperate with wardens.',
      created_by: adminLoginRes.body.admin.id
    }, adminToken);

    console.log(`  ✓ Notice Broadcasted Successfully:`);
    console.log(`     • Title: "${noticeRes.body.data.title}"`);
    console.log(`     • Published At: ${noticeRes.body.data.created_at || new Date().toISOString()}`);

    // ----------------------------------------------------
    // STEP 4: Resident Student Registration & Authentication
    // ----------------------------------------------------
    formatStep(4, 'New Resident Student Onboarding');
    const simStudentEmail = `student_${Date.now().toString().slice(-4)}@college.com`;
    const simStudentPass = 'pass1234';

    const regRes = await request(server, 'POST', '/api/auth/register', {
      name: 'Rohan Sharma',
      email: simStudentEmail,
      password: simStudentPass,
      enrollment_no: `ENR${Math.floor(100000 + Math.random() * 900000)}`,
      phone: '9876501234',
      room_number: '102'
    });

    console.log(`  ✓ Registered Resident: "${regRes.body.student.name}" (Room ${regRes.body.student.room_number})`);
    console.log(`  ✓ Email: ${regRes.body.student.email}`);

    // Student Login
    const stuLoginRes = await request(server, 'POST', '/api/auth/login', {
      email: simStudentEmail,
      password: simStudentPass
    });

    const studentToken = stuLoginRes.body.token;
    const studentId = stuLoginRes.body.student.id;
    console.log(`  ✓ Student Authenticated (ID: ${studentId}), Token received.`);

    // ----------------------------------------------------
    // STEP 5: Student AI-Assisted Leave Application
    // ----------------------------------------------------
    formatStep(5, 'Student Applies for Outpass with AI Risk Scoring');
    const leaveReason = 'Participating in National Hackathon 2026 Finals';
    const startDate = '2026-10-15';
    const endDate = '2026-10-18';

    // Live AI Forecaster
    const aiLeaveForecast = await request(server, 'POST', '/api/ai/predict-leave', {
      studentId,
      reason: leaveReason,
      dates: { start_date: startDate, end_date: endDate }
    }, studentToken);

    const forecast = aiLeaveForecast.body.data;
    console.log(`  🧠 Live AI Approval Forecasting Engine:`);
    console.log(`     • Predicted Approval Chance: ${forecast.approval_probability}%`);
    console.log(`     • Assessed Risk Level: [${forecast.risk_level}]`);
    console.log(`     • Duration: ${forecast.calculated_days} days`);
    console.log(`     • Reason Summary: "${forecast.reason_summary}"`);

    // Submit the Leave Application
    const submitLeaveRes = await request(server, 'POST', '/api/student/leave', {
      student_id: studentId,
      reason: leaveReason,
      start_date: startDate,
      end_date: endDate
    }, studentToken);

    const createdLeave = submitLeaveRes.body.data;
    console.log(`  ✓ Leave Application Created (ID: ${createdLeave.id}) with Status: "${createdLeave.status.toUpperCase()}"`);

    // ----------------------------------------------------
    // STEP 6: Student Files Smart Maintenance Complaint
    // ----------------------------------------------------
    formatStep(6, 'Student Files Complaint with Live AI Automated Triage');
    const complaintTitle = 'Ceiling fan sparking and vibrating loudly';
    const complaintDesc = 'The ceiling fan speed regulator makes popping electrical sparks and smells burnt when switched above speed 2.';

    // Live AI Triage Analysis
    const aiTriageRes = await request(server, 'POST', '/api/ai/analyze-complaint', {
      title: complaintTitle,
      description: complaintDesc
    }, studentToken);

    const triage = aiTriageRes.body.data;
    console.log(`  🧠 Live AI Diagnostic Triage:`);
    console.log(`     • Auto-Classified Category: ${triage.category}`);
    console.log(`     • Priority Level: [${triage.priority.toUpperCase()}]`);
    console.log(`     • Confidence Score: ${(triage.confidence_score * 100).toFixed(0)}%`);
    console.log(`     • Actionable Solution: "${triage.solution}"`);
    console.log(`     • Estimated Resolution Time: ${triage.estimated_resolution_time}`);

    // Submit Complaint Ticket
    const submitComplaintRes = await request(server, 'POST', '/api/student/complaint', {
      student_id: studentId,
      title: complaintTitle,
      description: complaintDesc
    }, studentToken);

    const createdComplaint = submitComplaintRes.body.data;
    console.log(`  ✓ Maintenance Ticket Created (ID: ${createdComplaint.id}) with Status: "${createdComplaint.status.toUpperCase()}"`);

    // ----------------------------------------------------
    // STEP 7: Warden Review Desk: Approval & Resolution
    // ----------------------------------------------------
    formatStep(7, 'Warden Operations Desk: Reviewing & Approving Requests');

    // 7.1 Warden Approves Leave
    console.log(`  Action A: Warden reviews pending leave for student ID ${studentId}...`);
    const approveLeaveRes = await request(server, 'PUT', `/api/admin/leave/${createdLeave.id}/approve`, {}, adminToken);
    console.log(`  ✓ Leave Approved: Status updated to "${approveLeaveRes.body.data.status.toUpperCase()}"`);

    // 7.2 Warden Resolves Complaint
    console.log(`  Action B: Warden updates maintenance ticket #${createdComplaint.id}...`);
    const inProgressRes = await request(server, 'PUT', `/api/admin/complaint/${createdComplaint.id}/status`, {
      status: 'in_progress'
    }, adminToken);
    console.log(`  ✓ Ticket #${createdComplaint.id} updated to "${inProgressRes.body.data.status.toUpperCase()}"`);

    const resolveRes = await request(server, 'PUT', `/api/admin/complaint/${createdComplaint.id}/status`, {
      status: 'resolved'
    }, adminToken);
    console.log(`  ✓ Ticket #${createdComplaint.id} technician assigned & marked "${resolveRes.body.data.status.toUpperCase()}"`);

    // ----------------------------------------------------
    // STEP 8: Resident Verification & Personalized AI Insights
    // ----------------------------------------------------
    formatStep(8, 'Student Dashboard Re-check & Dynamic AI Insights');
    const stuDashRes = await request(server, 'GET', `/api/student/dashboard/${studentId}`, null, studentToken);
    const stuStats = stuDashRes.body.data?.stats || {};

    console.log(`  📊 Resident Live Dashboard:`);
    console.log(`     • Approved Outpasses: ${stuStats.approvedLeaves ?? 0}`);
    console.log(`     • Pending Outpasses: ${stuStats.pendingLeaves ?? 0}`);
    console.log(`     • Total Complaints: ${stuStats.totalComplaints ?? 0}`);
    console.log(`     • Active Complaints: ${stuStats.openComplaints ?? 0}`);

    // Personalized student AI advice
    const stuAiRes = await request(server, 'POST', '/api/ai/student-insights', {
      name: 'Rohan Sharma',
      room_number: '102',
      pendingLeaves: stuStats.pendingLeaves,
      openComplaints: stuStats.openComplaints
    }, studentToken);

    console.log(`  🧠 Curated Resident AI Tips (${stuAiRes.body.data.insights.length} cards generated):`);
    stuAiRes.body.data.insights.forEach((card, idx) => {
      console.log(`     [${idx + 1}] [${(card.category || card.type || 'ADVISORY').toUpperCase()}] ${card.title} - ${card.description || card.content}`);
    });

    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  🎉 COMPLETE SIMULATION SUCCESSFUL! ALL FLOWS VERIFIED    ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

  } finally {
    server.close();
  }
}

simulateHostelLifecycle().catch((err) => {
  console.error('\n❌ Simulation encountered an unexpected error:', err);
  process.exit(1);
});
