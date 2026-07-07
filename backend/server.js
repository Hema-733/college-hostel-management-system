// backend/server.js
const express = require('express');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sequelize, Student, Admin, Leave, Complaint } = require('./models');
require('dotenv').config();

const app = express();
app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Server running!' });
});

// Test DB
app.get('/test-db', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ success: true, message: 'Database connected!' });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== REGISTER STUDENT =====
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, enrollment_no, phone } = req.body;

    // Validate
    if (!email || !password || !name) {
      return res.json({ success: false, message: 'Email, password, name required' });
    }

    // Check if email exists
    const existingStudent = await Student.findOne({ where: { email } });
    if (existingStudent) {
      return res.json({ success: false, message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Create student
    const student = await Student.create({
      email,
      password: hashedPassword,
      name,
      enrollment_no,
      phone
    });

    // Create JWT token
    const token = jwt.sign(
      { id: student.id, email: student.email, role: 'student' },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Student registered!',
      token,
      student: { id: student.id, email: student.email, name: student.name }
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== LOGIN STUDENT =====
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate
    if (!email || !password) {
      return res.json({ success: false, message: 'Email and password required' });
    }

    // Find student
    const student = await Student.findOne({ where: { email } });
    if (!student) {
      return res.json({ success: false, message: 'Invalid email or password' });
    }

    // Check password
    const isPasswordValid = await bcryptjs.compare(password, student.password);
    if (!isPasswordValid) {
      return res.json({ success: false, message: 'Invalid email or password' });
    }

    // Create JWT token
    const token = jwt.sign(
      { id: student.id, email: student.email, role: 'student' },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      student: { id: student.id, email: student.email, name: student.name }
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== REGISTER ADMIN =====
app.post('/api/auth/register-admin', async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;

    if (!email || !password || !name) {
      return res.json({ success: false, message: 'Email, password, name required' });
    }

    // Check if email exists
    const existingAdmin = await Admin.findOne({ where: { email } });
    if (existingAdmin) {
      return res.json({ success: false, message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Create admin
    const admin = await Admin.create({
      email,
      password: hashedPassword,
      name,
      phone
    });

    // Create JWT token
    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: 'admin' },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Admin registered!',
      token,
      admin: { id: admin.id, email: admin.email, name: admin.name }
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== LOGIN ADMIN =====
app.post('/api/auth/login-admin', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({ success: false, message: 'Email and password required' });
    }

    // Find admin
    const admin = await Admin.findOne({ where: { email } });
    if (!admin) {
      return res.json({ success: false, message: 'Invalid email or password' });
    }

    // Check password
    const isPasswordValid = await bcryptjs.compare(password, admin.password);
    if (!isPasswordValid) {
      return res.json({ success: false, message: 'Invalid email or password' });
    }

    // Create JWT token
    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: 'admin' },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      admin: { id: admin.id, email: admin.email, name: admin.name }
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== APPLY FOR LEAVE =====
app.post('/api/student/leave', async (req, res) => {
  try {
    const { student_id, start_date, end_date, reason } = req.body;

    // Validate
    if (!student_id || !start_date || !end_date) {
      return res.json({ success: false, message: 'Student ID, start_date, end_date required' });
    }

    // Create leave
    const leave = await Leave.create({
      student_id,
      start_date,
      end_date,
      reason,
      status: 'pending'
    });

    res.json({
      success: true,
      message: 'Leave applied!',
      data: leave
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== GET MY LEAVES =====
app.get('/api/student/leaves/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;

    const leaves = await Leave.findAll({
      where: { student_id }
    });

    res.json({
      success: true,
      data: leaves
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== ADMIN: APPROVE LEAVE =====
app.put('/api/admin/leave/:leave_id/approve', async (req, res) => {
  try {
    const { leave_id } = req.params;

    const leave = await Leave.findByPk(leave_id);
    if (!leave) {
      return res.json({ success: false, message: 'Leave not found' });
    }

    // Update status
    await leave.update({ status: 'approved' });

    res.json({
      success: true,
      message: 'Leave approved!',
      data: leave
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== ADMIN: REJECT LEAVE =====
app.put('/api/admin/leave/:leave_id/reject', async (req, res) => {
  try {
    const { leave_id } = req.params;

    const leave = await Leave.findByPk(leave_id);
    if (!leave) {
      return res.json({ success: false, message: 'Leave not found' });
    }

    // Update status
    await leave.update({ status: 'rejected' });

    res.json({
      success: true,
      message: 'Leave rejected!',
      data: leave
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== FILE COMPLAINT =====
app.post('/api/student/complaint', async (req, res) => {
  try {
    const { student_id, title, description } = req.body;

    // Validate
    if (!student_id || !title) {
      return res.json({ success: false, message: 'Student ID and title required' });
    }

    // Create complaint
    const complaint = await Complaint.create({
      student_id,
      title,
      description,
      status: 'open'
    });

    res.json({
      success: true,
      message: 'Complaint filed!',
      data: complaint
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== GET MY COMPLAINTS =====
app.get('/api/student/complaints/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;

    const complaints = await Complaint.findAll({
      where: { student_id }
    });

    res.json({
      success: true,
      data: complaints
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== ADMIN: UPDATE COMPLAINT STATUS =====
app.put('/api/admin/complaint/:complaint_id/status', async (req, res) => {
  try {
    const { complaint_id } = req.params;
    const { status } = req.body;

    const complaint = await Complaint.findByPk(complaint_id);
    if (!complaint) {
      return res.json({ success: false, message: 'Complaint not found' });
    }

    // Update status
    await complaint.update({ status });

    res.json({
      success: true,
      message: 'Complaint updated!',
      data: complaint
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✓ Server on port ${PORT}`);
});
