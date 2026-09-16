// backend/server.js
const express = require('express');
const cors = require('cors');
const compression = require('compression');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const {
  sequelize,
  Student,
  Admin,
  Room,
  Leave,
  Complaint,
  Notice,
  AIInsight
} = require('./models');

const aiService = require('./services/aiService');

const app = express();

// Middleware
app.use(compression());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key_hostel_2024';

// ==========================================
// Authentication Middleware
// ==========================================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    // If no token, check if student_id or admin_id is in query/params for compatibility
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// ==========================================
// Test & Health Check Endpoints
// ==========================================
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    system: 'College Hostel Management System with AI',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

app.get('/test-db', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ success: true, message: 'Database connection verified!' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==========================================
// AUTHENTICATION ENDPOINTS
// ==========================================

// Register Student
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, enrollment_no, phone, room_number } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: 'Email, password, and name are required' });
    }

    const existingStudent = await Student.findOne({ where: { email } });
    if (existingStudent) {
      return res.status(400).json({ success: false, message: 'Email is already registered' });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    const student = await Student.create({
      email,
      password: hashedPassword,
      name,
      enrollment_no: enrollment_no || `ENR${Date.now().toString().slice(-6)}`,
      phone: phone || '',
      room_number: room_number || '101',
      is_active: true
    });

    const token = jwt.sign(
      { id: student.id, email: student.email, role: 'student', name: student.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Student registered successfully!',
      token,
      student: {
        id: student.id,
        email: student.email,
        name: student.name,
        enrollment_no: student.enrollment_no,
        room_number: student.room_number,
        phone: student.phone
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Login Student
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const student = await Student.findOne({ where: { email } });
    if (!student) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!student.is_active) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact administration.' });
    }

    const isPasswordValid = await bcryptjs.compare(password, student.password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: student.id, email: student.email, role: 'student', name: student.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      student: {
        id: student.id,
        email: student.email,
        name: student.name,
        enrollment_no: student.enrollment_no,
        room_number: student.room_number,
        phone: student.phone
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Register Admin
app.post('/api/auth/register-admin', async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: 'Email, password, and name are required' });
    }

    const existingAdmin = await Admin.findOne({ where: { email } });
    if (existingAdmin) {
      return res.status(400).json({ success: false, message: 'Admin email already registered' });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    const admin = await Admin.create({
      email,
      password: hashedPassword,
      name,
      phone: phone || '',
      is_active: true
    });

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: 'admin', name: admin.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Admin registered successfully!',
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        phone: admin.phone
      }
    });
  } catch (error) {
    console.error('Admin registration error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Login Admin
app.post('/api/auth/login-admin', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('Admin login attempt:', email);

    // Validate
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ where: { email } });
    
    console.log('Admin found:', admin ? 'Yes' : 'No');

    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    const isPasswordValid = await bcryptjs.compare(password, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: 'admin', name: admin.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Admin login successful!',
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        phone: admin.phone
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==========================================
// STUDENT ENDPOINTS
// ==========================================

// Get student profile
app.get('/api/student/profile', authenticateToken, async (req, res) => {
  try {
    const studentId = req.user?.id || req.query.student_id;
    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Student ID required' });
    }

    const student = await Student.findByPk(studentId, {
      attributes: { exclude: ['password'] }
    });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update student profile (name, phone)
app.put('/api/student/profile', authenticateToken, async (req, res) => {
  try {
    const studentId = req.user?.id || req.body.student_id;
    const { name, phone } = req.body;

    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Student ID required' });
    }

    const student = await Student.findByPk(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    await student.update({
      name: name !== undefined ? name : student.name,
      phone: phone !== undefined ? phone : student.phone
    });

    res.json({
      success: true,
      message: 'Profile updated successfully!',
      data: {
        id: student.id,
        name: student.name,
        email: student.email,
        phone: student.phone,
        room_number: student.room_number,
        enrollment_no: student.enrollment_no
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Student Dashboard stats and recent notices
app.get('/api/student/dashboard/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;

    const student = await Student.findByPk(student_id, {
      attributes: { exclude: ['password'] }
    });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const totalLeaves = await Leave.count({ where: { student_id } });
    const pendingLeaves = await Leave.count({ where: { student_id, status: 'pending' } });
    const approvedLeaves = await Leave.count({ where: { student_id, status: 'approved' } });
    const totalComplaints = await Complaint.count({ where: { student_id } });
    const openComplaints = await Complaint.count({ where: { student_id, status: 'open' } });

    const notices = await Notice.findAll({
      limit: 5,
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        student,
        stats: {
          totalLeaves,
          pendingLeaves,
          approvedLeaves,
          totalComplaints,
          openComplaints
        },
        recentNotices: notices
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Apply for leave
app.post('/api/student/leave', async (req, res) => {
  try {
    const { student_id, start_date, end_date, reason } = req.body;

    if (!student_id || !start_date || !end_date) {
      return res.status(400).json({ success: false, message: 'student_id, start_date, and end_date are required' });
    }

    const leave = await Leave.create({
      student_id,
      start_date,
      end_date,
      reason: reason || '',
      status: 'pending'
    });

    res.json({
      success: true,
      message: 'Leave application submitted successfully!',
      data: leave
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all leaves for a student
app.get('/api/student/leaves/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;

    const leaves = await Leave.findAll({
      where: { student_id },
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: leaves
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// File a complaint
app.post('/api/student/complaint', async (req, res) => {
  try {
    const { student_id, title, description } = req.body;

    if (!student_id || !title) {
      return res.status(400).json({ success: false, message: 'student_id and title are required' });
    }

    const complaint = await Complaint.create({
      student_id,
      title,
      description: description || '',
      status: 'open'
    });

    // Automatically trigger AI analysis and save insight
    try {
      const aiAnalysis = await aiService.analyzeComplaint(title, description);
      await AIInsight.create({
        type: 'complaint_analysis',
        reference_id: complaint.id,
        category: aiAnalysis.category,
        priority: aiAnalysis.priority,
        ai_analysis: JSON.stringify(aiAnalysis),
        confidence_score: aiAnalysis.confidence_score
      });
    } catch (aiErr) {
      console.warn('AI insight auto-creation skipped:', aiErr.message);
    }

    res.json({
      success: true,
      message: 'Complaint filed successfully!',
      data: complaint
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all complaints for a student
app.get('/api/student/complaints/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;

    const complaints = await Complaint.findAll({
      where: { student_id },
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: complaints
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all notices (Student & Admin)
app.get('/api/notices', async (req, res) => {
  try {
    const notices = await Notice.findAll({
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: notices
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single notice
app.get('/api/notices/:notice_id', async (req, res) => {
  try {
    const { notice_id } = req.params;
    const notice = await Notice.findByPk(notice_id);
    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }
    res.json({ success: true, data: notice });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==========================================
// ADMIN ENDPOINTS
// ==========================================

// Admin Dashboard stats
app.get('/api/admin/dashboard', async (req, res) => {
  try {
    const totalStudents = await Student.count();
    const totalAdmins = await Admin.count();
    const pendingLeaves = await Leave.count({ where: { status: 'pending' } });
    const approvedLeaves = await Leave.count({ where: { status: 'approved' } });
    const openComplaints = await Complaint.count({ where: { status: 'open' } });
    const resolvedComplaints = await Complaint.count({ where: { status: 'resolved' } });
    const totalNotices = await Notice.count();
    const totalRooms = await Room.count();

    const stats = {
      totalStudents,
      totalAdmins,
      pendingLeaves,
      approvedLeaves,
      openComplaints,
      resolvedComplaints,
      totalNotices,
      totalRooms
    };

    // AI Operational Insights
    const aiIntelligence = await aiService.generateAdminInsights(stats);

    res.json({
      success: true,
      data: {
        ...stats,
        aiIntelligence
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all students
app.get('/api/admin/students', async (req, res) => {
  try {
    const students = await Student.findAll({
      attributes: { exclude: ['password'] },
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: students
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single student
app.get('/api/admin/students/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;
    const student = await Student.findByPk(student_id, {
      attributes: { exclude: ['password'] }
    });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update student info
app.put('/api/admin/students/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;
    const { name, phone, room_number, is_active } = req.body;

    const student = await Student.findByPk(student_id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    await student.update({
      name: name !== undefined ? name : student.name,
      phone: phone !== undefined ? phone : student.phone,
      room_number: room_number !== undefined ? room_number : student.room_number,
      is_active: is_active !== undefined ? is_active : student.is_active
    });

    res.json({
      success: true,
      message: 'Student updated successfully!',
      data: student
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Deactivate student
app.put('/api/admin/students/:student_id/deactivate', async (req, res) => {
  try {
    const { student_id } = req.params;
    const student = await Student.findByPk(student_id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    await student.update({ is_active: false });

    res.json({
      success: true,
      message: 'Student deactivated successfully!',
      data: student
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all leaves
app.get('/api/admin/leaves', async (req, res) => {
  try {
    const leaves = await Leave.findAll({
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'name', 'email', 'room_number', 'phone']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: leaves
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Approve leave
app.put('/api/admin/leave/:leave_id/approve', async (req, res) => {
  try {
    const { leave_id } = req.params;
    const leave = await Leave.findByPk(leave_id);

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave not found' });
    }

    await leave.update({ status: 'approved' });

    res.json({
      success: true,
      message: 'Leave approved successfully!',
      data: leave
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Reject leave
app.put('/api/admin/leave/:leave_id/reject', async (req, res) => {
  try {
    const { leave_id } = req.params;
    const leave = await Leave.findByPk(leave_id);

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave not found' });
    }

    await leave.update({ status: 'rejected' });

    res.json({
      success: true,
      message: 'Leave rejected successfully!',
      data: leave
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all complaints
app.get('/api/admin/complaints', async (req, res) => {
  try {
    const complaints = await Complaint.findAll({
      include: [
        {
          model: Student,
          as: 'student',
          attributes: ['id', 'name', 'email', 'room_number']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: complaints
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update complaint status
app.put('/api/admin/complaint/:complaint_id/status', async (req, res) => {
  try {
    const { complaint_id } = req.params;
    const { status } = req.body;

    const complaint = await Complaint.findByPk(complaint_id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    await complaint.update({ status });

    res.json({
      success: true,
      message: `Complaint marked as ${status}!`,
      data: complaint
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create notice
app.post('/api/admin/notice', async (req, res) => {
  try {
    const { title, description, created_by } = req.body;

    if (!title || !created_by) {
      return res.status(400).json({ success: false, message: 'Title and created_by are required' });
    }

    const notice = await Notice.create({
      title,
      description: description || '',
      created_by
    });

    res.json({
      success: true,
      message: 'Notice posted successfully!',
      data: notice
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all notices for admin
app.get('/api/admin/notices', async (req, res) => {
  try {
    const notices = await Notice.findAll({
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: notices
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update notice
app.put('/api/admin/notice/:notice_id', async (req, res) => {
  try {
    const { notice_id } = req.params;
    const { title, description } = req.body;

    const notice = await Notice.findByPk(notice_id);
    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }

    await notice.update({
      title: title || notice.title,
      description: description !== undefined ? description : notice.description
    });

    res.json({
      success: true,
      message: 'Notice updated successfully!',
      data: notice
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete notice
app.delete('/api/admin/notice/:notice_id', async (req, res) => {
  try {
    const { notice_id } = req.params;
    const notice = await Notice.findByPk(notice_id);

    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }

    await notice.destroy();

    res.json({
      success: true,
      message: 'Notice deleted successfully!'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==========================================
// ROOMS ENDPOINTS
// ==========================================
app.get('/api/rooms', async (req, res) => {
  try {
    const rooms = await Room.findAll({
      order: [['room_number', 'ASC']]
    });
    res.json({ success: true, data: rooms });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
// ===== TEMPORARY: CREATE ADMIN (DELETE AFTER USE) =====
app.post('/api/create-admin-temp', async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;

    console.log('Received data:', { email, password, name, phone });

    // Validate
    if (!email || !password || !name) {
      return res.json({ success: false, error: 'Email, password, and name required' });
    }

    // Check if email exists
    const existingAdmin = await Admin.findOne({ where: { email } });
    if (existingAdmin) {
      return res.json({ success: false, error: 'Email already exists' });
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    console.log('Creating admin with:', { email, name, phone });

    // Create admin
    const admin = await Admin.create({
      email,
      password: hashedPassword,
      name,
      phone: phone || null,
      is_active: true
    });

    console.log('Admin created:', admin.id);

    res.json({
      success: true,
      message: 'Admin created!',
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name
      }
    });
  } catch (error) {
    console.error('Error creating admin:', error);
    res.json({ success: false, error: error.message || 'Failed to create admin' });
  }
});

// ==========================================
// AI ENDPOINTS
// ==========================================

// 1. Analyze Complaint
app.post('/api/ai/analyze-complaint', async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, message: 'Title is required for AI analysis' });
    }

    const analysis = await aiService.analyzeComplaint(title, description);

    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. Predict Leave Approval
app.post('/api/ai/predict-leave', async (req, res) => {
  try {
    const { studentId, reason, dates } = req.body;
    if (!reason || !dates) {
      return res.status(400).json({ success: false, message: 'Reason and dates are required for AI prediction' });
    }

    const prediction = await aiService.predictLeaveApproval(studentId, reason, dates);

    res.json({
      success: true,
      data: prediction
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. Student Personalized Insights
app.post('/api/ai/student-insights', async (req, res) => {
  try {
    const studentData = req.body;
    const insights = await aiService.generateStudentInsights(studentData);

    res.json({
      success: true,
      data: insights
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Admin Operational Insights
app.get('/api/ai/admin-insights', async (req, res) => {
  try {
    let totalStudents = 0, pendingLeaves = 0, openComplaints = 0, totalNotices = 0;
    try {
      totalStudents = await Student.count();
      pendingLeaves = await Leave.count({ where: { status: 'pending' } });
      openComplaints = await Complaint.count({ where: { status: 'open' } });
      totalNotices = await Notice.count();
    } catch (dbErr) {
      // Graceful fallback defaults when offline
    }

    const insights = await aiService.generateAdminInsights({
      totalStudents,
      pendingLeaves,
      openComplaints,
      totalNotices
    });

    res.json({
      success: true,
      data: insights
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==========================================
// SEEDING TEST DATA & SERVER STARTUP
// ==========================================
const seedDatabase = async () => {
  try {
    if (sequelize.getDialect() === 'sqlite') {
      await sequelize.sync();
    } else {
      await sequelize.sync({ alter: true });
    }
    console.log('✓ Database synchronized successfully');

    // Seed Admins
    const adminCount = await Admin.count();
    if (adminCount === 0) {
      const adminHashedPassword = await bcryptjs.hash('admin123', 10);
      await Admin.bulkCreate([
        {
          email: 'admin@college.com',
          password: adminHashedPassword,
          name: 'Chief Warden',
          phone: '9876543201',
          is_active: true
        },
        {
          email: 'admin2@college.com',
          password: adminHashedPassword,
          name: 'Assistant Warden',
          phone: '9876543202',
          is_active: true
        }
      ]);
      console.log('✓ Seeded test admins (admin@college.com, admin2@college.com)');
    }

    // Seed Rooms
    const roomCount = await Room.count();
    if (roomCount === 0) {
      await Room.bulkCreate([
        { room_number: '101', floor: 1, capacity: 2, occupied: 1, is_available: true },
        { room_number: '102', floor: 1, capacity: 2, occupied: 0, is_available: true },
        { room_number: '103', floor: 1, capacity: 3, occupied: 0, is_available: true }
      ]);
      console.log('✓ Seeded test rooms (101, 102, 103)');
    }

    // Seed Test Student
    const studentCount = await Student.count();
    if (studentCount === 0) {
      const studentHashedPassword = await bcryptjs.hash('test123', 10);
      const student = await Student.create({
        email: 'test@college.com',
        password: studentHashedPassword,
        name: 'Alex Johnson',
        enrollment_no: 'ENR2024001',
        phone: '9876543210',
        room_number: '101',
        is_active: true
      });

      // Sample notice
      await Notice.create({
        title: 'Hostel Quiet Hours & Wi-Fi Upgrade Notice',
        description: 'Quiet study hours begin at 10:00 PM nightly. High-speed 5GHz access points have been upgraded on Floor 1.',
        created_by: 1
      });

      // Sample leave
      await Leave.create({
        student_id: student.id,
        start_date: new Date(),
        end_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        reason: 'Attending National Technical Symposium at IIT Campus',
        status: 'pending'
      });

      // Sample complaint
      const complaint = await Complaint.create({
        student_id: student.id,
        title: 'Bathroom tap leaking slowly',
        description: 'Room 101 washroom tap has a persistent leak when closed tightly.',
        status: 'open'
      });

      await AIInsight.create({
        type: 'complaint_analysis',
        reference_id: complaint.id,
        category: 'Plumbing',
        priority: 'High',
        ai_analysis: JSON.stringify({
          category: 'Plumbing',
          priority: 'High',
          solution: 'Assign hostel plumber to inspect faucet washers and reseal pipe fitting.',
          estimated_resolution_time: '12-24 hours',
          confidence_score: 0.94
        }),
        confidence_score: 0.94
      });

      console.log('✓ Seeded test student (test@college.com / test123) and sample records');
    }
  } catch (err) {
    console.warn('Seeding notice (continuing):', err.message);
  }
};

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(PORT, async () => {
    console.log(`✓ Server on port ${PORT}`);
    await seedDatabase();
  });
}

module.exports = { app, seedDatabase };
