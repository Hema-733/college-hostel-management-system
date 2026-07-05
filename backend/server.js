// backend/server.js
const express = require('express');
const { sequelize, Student } = require('./models');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Server is running!' });
});

// Test database connection
app.get('/test-db', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ success: true, message: 'Database connected!' });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Get all students
app.get('/api/students', async (req, res) => {
  try {
    const students = await Student.findAll();
    res.json({ success: true, data: students });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Create new student
app.post('/api/students', async (req, res) => {
  try {
    const { email, password, name, enrollment_no, phone } = req.body;

    if (!email || !password || !name) {
      return res.json({ success: false, message: 'Email, password, name required' });
    }

    const student = await Student.create({
      email,
      password,
      name,
      enrollment_no,
      phone
    });

    res.json({ success: true, data: student, message: 'Student created!' });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✓ Server on port ${PORT}`);
});