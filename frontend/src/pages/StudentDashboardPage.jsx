// frontend/src/pages/StudentDashboardPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function StudentDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const studentId = user?.id;

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await API.get(`/student/dashboard/${studentId}`);
      if (response.data.success) {
        setDashboard(response.data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    navigate('/login');
  };

 // import LoadingSpinner from '../components/LoadingSpinner';

// ... then in the component:

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', padding: '2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '28px', marginBottom: '2rem', fontWeight: 'bold' }}>Leave Requests</h1>
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* Navbar */}
      <nav style={{ backgroundColor: '#3b82f6', color: 'white', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Hostel Management</h1>
        <div>
          <span style={{ marginRight: '1rem' }}>Hi, {dashboard?.student?.name}</span>
          <button
            onClick={handleLogout}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '28px', marginBottom: '2rem', fontWeight: 'bold' }}>Dashboard</h2>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <StatCard
            title="Total Leaves"
            value={dashboard?.stats?.totalLeaves || 0}
            color="#3b82f6"
          />
          <StatCard
            title="Pending Leaves"
            value={dashboard?.stats?.pendingLeaves || 0}
            color="#f59e0b"
          />
          <StatCard
            title="Total Complaints"
            value={dashboard?.stats?.totalComplaints || 0}
            color="#ef4444"
          />
          <StatCard
            title="Open Complaints"
            value={dashboard?.stats?.openComplaints || 0}
            color="#8b5cf6"
          />
        </div>

        {/* Quick Actions */}
        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>Quick Actions</h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/student/leave')}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              Apply for Leave
            </button>
            <button
              onClick={() => navigate('/student/complaint')}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              File Complaint
            </button>
            <button
              onClick={() => navigate('/student/profile')}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              View Profile
            </button>
          </div>
        </div>

        {/* Recent Notices */}
        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>Recent Notices</h3>
          {dashboard?.recentNotices?.length > 0 ? (
            dashboard.recentNotices.map((notice) => (
              <div key={notice.id} style={{ padding: '1rem', borderBottom: '1px solid #e5e7eb', marginBottom: '0.5rem' }}>
                <h4 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>{notice.title}</h4>
                <p style={{ color: '#6b7280', fontSize: '14px' }}>{notice.description}</p>
              </div>
            ))
          ) : (
            <p style={{ color: '#6b7280' }}>No notices yet</p>
          )}
        </div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ title, value, color }) {
  return (
    <div style={{
      backgroundColor: 'white',
      padding: '1.5rem',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      borderLeft: `4px solid ${color}`
    }}>
      <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '0.5rem' }}>{title}</p>
      <p style={{ fontSize: '32px', fontWeight: 'bold', color }}>
        {value}
      </p>
    </div>
  );
}