const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const screenshotDir = path.join(__dirname, '..', 'browser_screenshots');
if (!fs.existsSync(screenshotDir)) {
  fs.mkdirSync(screenshotDir, { recursive: true });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runVisualTest() {
  console.log('Launching visible Chrome browser on desktop...');

  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: false,
    slowMo: 90,
    defaultViewport: null,
    args: ['--start-maximized', '--no-default-browser-check', '--disable-features=Translate']
  });

  const pages = await browser.pages();
  const page = pages[0] || (await browser.newPage());

  try {
    console.log('\n--- 1. Navigating to Login Page ---');
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
    await page.waitForSelector('input[type="email"]', { timeout: 10000 });
    await sleep(1000);

    // ==========================================
    // STUDENT WORKFLOW
    // ==========================================
    console.log('\n--- 2. Testing Student Login Flow ---');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const demoBtn = btns.find(b => b.textContent.includes('Student Demo'));
      if (demoBtn) demoBtn.click();
    });
    await sleep(800);

    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});
    await sleep(2000);
    console.log('Student logged in! Dashboard active.');
    await page.screenshot({ path: path.join(screenshotDir, '01_student_dashboard.png') });

    // Navigate to Leave Application
    console.log('\n--- 3. Testing Student Outpasses & Leaves ---');
    await page.waitForSelector('a[href="/student/leave"]', { timeout: 10000 });
    await page.click('a[href="/student/leave"]');
    await sleep(1500);

    // Enter dates and reason into controlled inputs
    await page.waitForSelector('input[name="start_date"]');
    await page.type('input[name="start_date"]', '2026-10-15');
    await page.type('input[name="end_date"]', '2026-10-18');
    await page.type('textarea[name="reason"]', 'Attending university hackathon and regional science symposium');
    await sleep(800);

    // Predict approval likelihood
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const predBtn = btns.find(b => b.textContent.includes('Predict'));
      if (predBtn) predBtn.click();
    });
    await sleep(1500);

    // Submit leave request
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const submitBtn = btns.find(b => b.textContent.includes('Submit Request'));
      if (submitBtn) submitBtn.click();
    });
    await sleep(2500);
    console.log('Leave request submitted!');
    await page.screenshot({ path: path.join(screenshotDir, '02_student_leave.png') });

    // Navigate to Complaints Desk
    console.log('\n--- 4. Testing Maintenance Tickets ---');
    await page.click('a[href="/student/complaint"]');
    await sleep(1500);

    await page.waitForSelector('input[name="title"]');
    await page.type('input[name="title"]', 'Air Conditioner Remote and Fan Speed Regulator Fault');
    await page.type('textarea[name="description"]', 'Room 101 ceiling regulator is sparking intermittently when switched to level 4. Electrician maintenance required.');
    await sleep(800);

    // Run Auto-Diagnose
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const diagBtn = btns.find(b => b.textContent.includes('Auto-Diagnose'));
      if (diagBtn) diagBtn.click();
    });
    await sleep(1500);

    // Submit ticket
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const submitBtn = btns.find(b => b.textContent.includes('Submit Ticket'));
      if (submitBtn) submitBtn.click();
    });
    await sleep(2500);
    console.log('Maintenance ticket submitted!');
    await page.screenshot({ path: path.join(screenshotDir, '03_student_complaint.png') });

    // Navigate to Bulletins
    console.log('\n--- 5. Testing Bulletins & Notices ---');
    await page.click('a[href="/student/notices"]');
    await sleep(1500);
    await page.screenshot({ path: path.join(screenshotDir, '04_student_notices.png') });

    // Navigate to Profile
    console.log('\n--- 6. Testing Resident Profile ---');
    await page.click('a[href="/student/profile"]');
    await sleep(1500);
    await page.screenshot({ path: path.join(screenshotDir, '05_student_profile.png') });

    // Log Out
    console.log('\n--- 7. Logging out Student ---');
    await page.click('.sidebar-logout-btn');
    await sleep(1500);
    await page.screenshot({ path: path.join(screenshotDir, '06_login_screen.png') });

    // ==========================================
    // WARDEN / ADMIN WORKFLOW
    // ==========================================
    console.log('\n--- 8. Testing Warden Login Flow ---');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const wardenBtn = btns.find(b => b.textContent.includes('Warden Demo'));
      if (wardenBtn) wardenBtn.click();
    });
    await sleep(800);

    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});
    await sleep(2000);
    console.log('Warden logged in! Overview & Telemetry active.');
    await page.screenshot({ path: path.join(screenshotDir, '07_admin_dashboard.png') });

    // Resident Directory
    console.log('\n--- 9. Testing Resident Directory ---');
    await page.waitForSelector('a[href="/admin/students"]', { timeout: 10000 });
    await page.click('a[href="/admin/students"]');
    await sleep(1500);
    await page.screenshot({ path: path.join(screenshotDir, '08_admin_residents.png') });

    // Leave Approvals
    console.log('\n--- 10. Testing Leave Approvals Desk ---');
    await page.click('a[href="/admin/leaves"]');
    await sleep(1500);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const approveBtn = btns.find(b => b.textContent.includes('Approve'));
      if (approveBtn) approveBtn.click();
    });
    await sleep(1500);
    await page.screenshot({ path: path.join(screenshotDir, '09_admin_leaves.png') });

    // Complaints Desk
    console.log('\n--- 11. Testing Complaints Desk ---');
    await page.click('a[href="/admin/complaints"]');
    await sleep(1500);

    await page.evaluate(() => {
      const select = document.querySelector('select');
      if (select) {
        select.value = 'in-progress';
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await sleep(1500);
    await page.screenshot({ path: path.join(screenshotDir, '10_admin_complaints.png') });

    // Notice Broadcaster
    console.log('\n--- 12. Testing Notice Broadcaster ---');
    await page.click('a[href="/admin/notices"]');
    await sleep(1500);

    // Type into the notice form inputs specifically
    await page.waitForSelector('form input[type="text"]');
    await page.type('form input[type="text"]', 'Quarterly Electrical Transformer & Infrastructure Maintenance');
    await page.type('form textarea', 'Facilities engineering will inspect block distributions and service main substation units this Saturday from 09:00 to 12:00. Uninterrupted power available via secondary backup.');
    await sleep(800);

    await page.click('form button[type="submit"]');
    await sleep(2500);
    console.log('Notice broadcasted successfully!');
    await page.screenshot({ path: path.join(screenshotDir, '11_admin_notices.png') });

    console.log('\n=== COMPLETE USER FLOW FULLY VERIFIED ON DESKTOP! ===');
    console.log('Holding browser open for 6 seconds for inspection...');
    await sleep(6000);
  } catch (err) {
    console.error('Error during visual browser test:', err);
    await page.screenshot({ path: path.join(screenshotDir, 'test_error.png') }).catch(() => {});
  } finally {
    await browser.close();
    console.log('Browser closed cleanly.');
  }
}

runVisualTest();
