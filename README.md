# College Hostel Management System

A full-stack web application for managing hostel operations.

## Features

### Student
- Register & Login
- Dashboard
- Apply for leave
- File complaints
- View notices

### Admin
- Manage students
- Approve/reject leaves
- Update complaint status
- Post notices
- View dashboard

## Tech Stack

- **Frontend:** React, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **Authentication:** JWT, bcryptjs

## Installation

### Frontend
```bash
cd frontend
npm install
npm start
```

### Backend
```bash
cd backend
npm install
npm start
```

## API Endpoints

- POST `/api/auth/register` - Register student
- POST `/api/auth/login` - Login student
- POST `/api/auth/register-admin` - Register admin
- POST `/api/auth/login-admin` - Login admin
- GET `/api/admin/students` - List all students
- POST `/api/student/leave` - Apply for leave
- POST `/api/student/complaint` - File complaint
- GET `/api/admin/dashboard` - Admin stats

## Database

Tables: students, admins, rooms, leaves, complaints, notices

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: PostgreSQL

---

Made by: Your Name
