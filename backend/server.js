const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sequelize, Student, Admin, Leave, Complaint, Notice } = require('./models');
require('dotenv').config();

//const app = express();

// CORS first
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// Then JSON parser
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

    console.log('Admin login attempt:', email);

    // Validate
    if (!email || !password) {
      return res.json({ success: false, message: 'Email and password required' });
    }

    // Find admin
    const admin = await Admin.findOne({ where: { email } });
    
    console.log('Admin found:', admin ? 'Yes' : 'No');

    if (!admin) {
      return res.json({ success: false, message: 'Invalid email or password' });
    }

    // Check password
    const passwordMatch = await bcryptjs.compare(password, admin.password);
    
    console.log('Password match:', passwordMatch);

    if (!passwordMatch) {
      return res.json({ success: false, message: 'Invalid email or password' });
    }

    // Create JWT token
    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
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


// ===== ADMIN: GET ALL STUDENTS =====
app.get('/api/admin/students', async (req, res) => {
  try {
    const students = await Student.findAll({
      attributes: { exclude: ['password'] } // Don't send passwords
    });

    res.json({
      success: true,
      data: students
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== ADMIN: GET SINGLE STUDENT =====
app.get('/api/admin/students/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;

    const student = await Student.findByPk(student_id, {
      attributes: { exclude: ['password'] }
    });

    if (!student) {
      return res.json({ success: false, message: 'Student not found' });
    }

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== ADMIN: UPDATE STUDENT =====
app.put('/api/admin/students/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;
    const { name, phone, room_number } = req.body;

    const student = await Student.findByPk(student_id);
    if (!student) {
      return res.json({ success: false, message: 'Student not found' });
    }

    // Update only allowed fields
    await student.update({
      name: name || student.name,
      phone: phone || student.phone,
      room_number: room_number || student.room_number
    });

    res.json({
      success: true,
      message: 'Student updated!',
      data: student
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== ADMIN: DEACTIVATE STUDENT =====
app.put('/api/admin/students/:student_id/deactivate', async (req, res) => {
  try {
    const { student_id } = req.params;

    const student = await Student.findByPk(student_id);
    if (!student) {
      return res.json({ success: false, message: 'Student not found' });
    }

    await student.update({ is_active: false });

    res.json({
      success: true,
      message: 'Student deactivated!',
      data: student
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== ADMIN: GET ALL LEAVES =====
app.get('/api/admin/leaves', async (req, res) => {
  try {
    const leaves = await Leave.findAll();

    res.json({
      success: true,
      data: leaves
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== ADMIN: GET ALL COMPLAINTS =====
app.get('/api/admin/complaints', async (req, res) => {
  try {
    const complaints = await Complaint.findAll();

    res.json({
      success: true,
      data: complaints
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});


// ===== CREATE NOTICE =====
app.post('/api/admin/notice', async (req, res) => {
  try {
    const { title, description, created_by } = req.body;

    // Validate
    if (!title || !created_by) {
      return res.json({ success: false, message: 'Title and created_by required' });
    }

    // Create notice
    const notice = await Notice.create({
      title,
      description,
      created_by
    });

    res.json({
      success: true,
      message: 'Notice created!',
      data: notice
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== GET ALL NOTICES =====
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
    res.json({ success: false, error: error.message });
  }
});

// ===== GET SINGLE NOTICE =====
app.get('/api/notices/:notice_id', async (req, res) => {
  try {
    const { notice_id } = req.params;

    const notice = await Notice.findByPk(notice_id);
    if (!notice) {
      return res.json({ success: false, message: 'Notice not found' });
    }

    res.json({
      success: true,
      data: notice
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== UPDATE NOTICE =====
app.put('/api/admin/notice/:notice_id', async (req, res) => {
  try {
    const { notice_id } = req.params;
    const { title, description } = req.body;

    const notice = await Notice.findByPk(notice_id);
    if (!notice) {
      return res.json({ success: false, message: 'Notice not found' });
    }

    await notice.update({
      title: title || notice.title,
      description: description || notice.description
    });

    res.json({
      success: true,
      message: 'Notice updated!',
      data: notice
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// ===== DELETE NOTICE =====
app.delete('/api/admin/notice/:notice_id', async (req, res) => {
  try {
    const { notice_id } = req.params;

    const notice = await Notice.findByPk(notice_id);
    if (!notice) {
      return res.json({ success: false, message: 'Notice not found' });
    }

    await notice.destroy();

    res.json({
      success: true,
      message: 'Notice deleted!'
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});


// ===== ADMIN DASHBOARD =====
app.get('/api/admin/dashboard', async (req, res) => {
  try {
    // Get all counts
    const totalStudents = await Student.count();
    const totalAdmins = await Admin.count();
    const pendingLeaves = await Leave.count({ where: { status: 'pending' } });
    const approvedLeaves = await Leave.count({ where: { status: 'approved' } });
    const openComplaints = await Complaint.count({ where: { status: 'open' } });
    const totalNotices = await Notice.count();

    res.json({
      success: true,
      data: {
        totalStudents,
        totalAdmins,
        pendingLeaves,
        approvedLeaves,
        openComplaints,
        totalNotices
      }
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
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
// ===== STUDENT DASHBOARD =====
app.get('/api/student/dashboard/:student_id', async (req, res) => {
  try {
    const { student_id } = req.params;

    // Get student info
    const student = await Student.findByPk(student_id);
    if (!student) {
      return res.json({ success: false, message: 'Student not found' });
    }

    // Get counts
    const totalLeaves = await Leave.count({ where: { student_id } });
    const pendingLeaves = await Leave.count({ where: { student_id, status: 'pending' } });
    const totalComplaints = await Complaint.count({ where: { student_id } });
    const openComplaints = await Complaint.count({ where: { student_id, status: 'open' } });

    // Get recent notices
    const notices = await Notice.findAll({
      limit: 5,
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        student: {
          id: student.id,
          name: student.name,
          email: student.email,
          room_number: student.room_number
        },
        stats: {
          totalLeaves,
          pendingLeaves,
          totalComplaints,
          openComplaints
        },
        recentNotices: notices
      }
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
