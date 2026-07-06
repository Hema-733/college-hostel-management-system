// backend/server.js
const express = require('express');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sequelize, Student, Admin } = require('./models');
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

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✓ Server on port ${PORT}`);
});