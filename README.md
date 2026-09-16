# 🏨 College Hostel Management System (HostelSync AI)

A complete, production-ready, full-stack web application designed for comprehensive college hostel operations, powered by integrated **Artificial Intelligence**. Built with **Node.js, Express, Sequelize, PostgreSQL (Neon Cloud), and React**.

---

## 🌟 Key Features

### 1. 🎓 Resident Student Portal
- **Interactive Dashboard**: Real-time stats (active outpasses, pending leaves, open complaints, room information).
- **AI-Powered Leave Applications**: Real-time leave approval probability forecasting, absence duration calculator, and risk factors analysis.
- **Smart Maintenance Complaints**: Submit facility tickets with live **AI automated triage & classification** (category, priority, suggested solution, confidence score, and expected turnaround).
- **Hostel Notice Bulletins**: Official warden notices and announcements feed.
- **Resident Profile**: View and edit contact details, room allocation, and status.

### 2. 🛡️ Warden & Administrator Management
- **Operations Overview**: High-level telemetry of residents, outpasses, maintenance backlog, and room capacity.
- **AI Operational Intelligence**: Automated anomaly detection, leave volume spike warnings, and preventive maintenance alerts.
- **Student Roster Management**: Resident directory with live search, room filtering, account deactivation, and **CSV export**.
- **Leave Request Approvals**: View student outpasses with AI risk scoring; instant 1-click **Approve** or **Reject**.
- **Complaints Triage Desk**: View tickets categorized by AI with suggested solutions and status updater (`Open` ➔ `In Progress` ➔ `Resolved`).
- **Notice Board Broadcaster**: Publish and delete hostel-wide announcements in real time.

### 3. 🧠 Integrated AI Services
- **Automated Complaint Classification**: Categorizes issues (Plumbing, Electrical, Sanitation, Wi-Fi, Food/Mess, Security) with priority scoring and suggested fixes.
- **Leave Approval Forecaster**: Evaluates absence reason, duration, and term schedule to predict approval likelihood %.
- **Personalized Student Insights**: Curated tips for quiet hours, Wi-Fi peak speeds, energy conservation, and ticket progress.
- **Warden Intelligence Alerts**: Detects spikes in weekend leave requests or facility complaints to prevent bottlenecks.

---

## 🔑 Test Credentials

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Admin (Chief Warden)** | `admin@college.com` | `admin123` | Full administrative control |
| **Admin (Assistant Warden)** | `admin2@college.com` | `admin123` | Secondary admin account |
| **Resident Student** | `test@college.com` | `test123` | Sample student in Room 101 |

> Quick login buttons are also provided directly on the Login page for one-click testing!

---

## 🏗️ Architecture & Tech Stack

- **Backend**: Node.js, Express.js, Sequelize ORM, PostgreSQL (`pg`), JWT, bcryptjs, compression, CORS.
- **Database**: PostgreSQL (Compatible with **Neon Cloud** and local PostgreSQL) with 7 relational models:
  - `Students`, `Admins`, `Rooms`, `Leaves`, `Complaints`, `Notices`, `AIInsights`
- **Frontend**: React, React Router v7, Axios, Modern Design System with Google Fonts (Plus Jakarta Sans & Outfit), Glassmorphism, and dynamic animations.
- **AI Engine**: OpenAI API (`gpt-3.5-turbo` / `gpt-4o-mini`) with automatic heuristic NLP reasoning fallback engine for zero downtime.

---

## 🚀 Getting Started Locally

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL installed locally or a free [Neon](https://neon.tech) cloud database.

### 2. Backend Setup
```bash
cd backend
npm install

# Configure environment
cp .env.example .env
```
Edit `backend/.env`:
```env
PORT=5000
DATABASE_URL=postgresql://user:password@host/hostel_db
JWT_SECRET=your_secret_key_hostel_2024
NODE_ENV=development
OPENAI_API_KEY=your_openai_key
OPENAI_MODEL=gpt-3.5-turbo
CORS_ORIGIN=http://localhost:3000
```
Start backend server:
```bash
node server.js
# Output: ✓ Server on port 5000
```
*Note: The database tables and test accounts are auto-synchronized and seeded on the first run!*

### 3. Frontend Setup
```bash
cd frontend
npm install

# Start development server
npm start
```
Open `http://localhost:3000` in your browser.

### 4. Running Simulations & Tests
```bash
cd backend
# Run the automated API & AI intelligence test suite (27 checks)
npm test

# Run the comprehensive multi-role operational lifecycle simulation
npm run simulate
```
*(Tip: Set `USE_SQLITE=true` in `backend/.env` for instant zero-config testing without external database dependencies)*

---

## 🌐 Deployment Guide

### Database (Neon PostgreSQL)
1. Sign up at [neon.tech](https://neon.tech) and create a project named `hostel_db`.
2. Copy the pooled connection string (e.g., `postgresql://user:pass@ep-xyz.us-east-2.aws.neon.tech/hostel_db?sslmode=require`).

### Backend (Render)
1. Create a **Web Service** on [render.com](https://render.com) linked to this repository.
2. Root Directory: `backend`
3. Build Command: `npm install`
4. Start Command: `node server.js`
5. Configure Environment Variables:
   - `DATABASE_URL`: *(Your Neon PostgreSQL connection string)*
   - `JWT_SECRET`: `your_production_secret_key`
   - `NODE_ENV`: `production`
   - `OPENAI_API_KEY`: *(Your OpenAI Key)*
   - `CORS_ORIGIN`: `https://your-frontend.vercel.app`

### Frontend (Vercel)
1. Import repository on [vercel.com](https://vercel.com).
2. Root Directory: `frontend`
3. Framework Preset: `Create React App`
4. Environment Variables:
   - `REACT_APP_API_URL`: `https://your-backend.onrender.com/api`
5. Deploy!

---

## 📡 Backend API Endpoints

### Authentication
- `POST /api/auth/register` - Register student resident
- `POST /api/auth/login` - Student login (returns JWT)
- `POST /api/auth/register-admin` - Register admin warden
- `POST /api/auth/login-admin` - Admin warden login

### Student Operations
- `GET /api/student/profile` - Get student profile
- `PUT /api/student/profile` - Update profile (name, phone)
- `GET /api/student/dashboard/:student_id` - Student stats & recent bulletins
- `POST /api/student/leave` - Apply for outpass / leave
- `GET /api/student/leaves/:student_id` - Get student's leave records
- `POST /api/student/complaint` - Submit maintenance complaint
- `GET /api/student/complaints/:student_id` - Get student's filed complaints
- `GET /api/notices` - View all published hostel notices

### Admin Operations
- `GET /api/admin/dashboard` - Operational telemetry & stats
- `GET /api/admin/students` - All registered residents
- `GET /api/admin/students/:student_id` - Single resident info
- `PUT /api/admin/students/:student_id` - Update resident record
- `PUT /api/admin/students/:student_id/deactivate` - Deactivate student
- `GET /api/admin/leaves` - View all leave requests with student info
- `PUT /api/admin/leave/:leave_id/approve` - Approve leave
- `PUT /api/admin/leave/:leave_id/reject` - Reject leave
- `GET /api/admin/complaints` - View all complaints with resident info
- `PUT /api/admin/complaint/:complaint_id/status` - Update complaint status
- `POST /api/admin/notice` - Post new announcement
- `GET /api/admin/notices` - View all announcements
- `PUT /api/admin/notice/:notice_id` - Update announcement
- `DELETE /api/admin/notice/:notice_id` - Delete announcement
- `GET /api/rooms` - View all hostel rooms

### AI Intelligence Endpoints
- `POST /api/ai/analyze-complaint` - Classifies category, priority, solution, confidence
- `POST /api/ai/predict-leave` - Predicts approval likelihood %, risk factors, and duration
- `POST /api/ai/student-insights` - Generates personalized wellness & hostel tips
- `GET /api/ai/admin-insights` - Anomaly detection & operational recommendations

---

## 📄 License
ISC License. College Hostel Management System with AI.
