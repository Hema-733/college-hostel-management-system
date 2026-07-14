// frontend/src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import StudentLeavePage from './pages/StudentLeavePage';
import StudentComplaintPage from './pages/StudentComplaintPage';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminStudentsPage from './pages/AdminStudentsPage';
import AdminLeavesPage from './pages/AdminLeavesPage';
import AdminComplaintsPage from './pages/AdminComplaintsPage';
import StudentNoticesPage from './pages/StudentNoticesPage';
import StudentProfilePage from './pages/StudentProfilePage';
import AdminNoticesPage from './pages/AdminNoticesPage';
import ErrorBoundary from './components/ErrorBoundary';


function App() {
  return (
    <ErrorBoundary>
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Protected Student Routes */}
        <Route path="/student/dashboard" element={
          <ProtectedRoute>
            <StudentDashboardPage />
          </ProtectedRoute>
        } />
        <Route path="/student/leave" element={
          <ProtectedRoute>
            <StudentLeavePage />
          </ProtectedRoute>
        } />
        <Route path="/student/complaint" element={
          <ProtectedRoute>
            <StudentComplaintPage />
          </ProtectedRoute>
        } />
        
        <Route path="/" element={<Navigate to="/login" />} />
        {/* Protected Admin Routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute>
            <AdminDashboardPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/students" element={
          <ProtectedRoute>
            <AdminStudentsPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/leaves" element={
          <ProtectedRoute>
            <AdminLeavesPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/complaints" element={
          <ProtectedRoute>
            <AdminComplaintsPage />
          </ProtectedRoute>
        } />
        <Route path="/student/notices" element={
          <ProtectedRoute>
            <StudentNoticesPage />
          </ProtectedRoute>
        } />
        <Route path="/student/profile" element={
          <ProtectedRoute>
            <StudentProfilePage />
          </ProtectedRoute>
        } />
        <Route path="/admin/notices" element={
          <ProtectedRoute>
            <AdminNoticesPage />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  </ErrorBoundary>
  );
}

export default App;