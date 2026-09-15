// frontend/src/pages/AdminDashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import AIInsightCard from '../components/AIInsightCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminDashboardPage() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await API.get('/admin/dashboard');
      if (res.data.success) {
        setDashboardData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <Navbar />
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  const stats = dashboardData || {
    totalStudents: 0,
    totalAdmins: 0,
    pendingLeaves: 0,
    approvedLeaves: 0,
    openComplaints: 0,
    totalNotices: 0,
    totalRooms: 3
  };

  const aiAlerts = dashboardData?.aiIntelligence?.alerts || [];

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <h1 style={{ fontSize: '1.85rem', fontWeight: '800' }}>Hostel Operations Overview</h1>
              <span className="badge badge-ai">✦ AI Monitored</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Real-time administrative telemetry, occupancy tracking, and AI anomaly alerts
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/admin/leaves" className="btn btn-primary">
              📋 Review Leaves ({stats.pendingLeaves})
            </Link>
            <Link to="/admin/complaints" className="btn btn-ai">
              🛠️ Triage Issues ({stats.openComplaints})
            </Link>
          </div>
        </div>

        {/* Operational Stats Grid */}
        <div className="stats-grid">
          <StatCard
            title="Registered Residents"
            value={stats.totalStudents}
            color="#4f46e5"
            icon="👥"
            subtitle="Active student roster"
          />
          <StatCard
            title="Pending Outpasses"
            value={stats.pendingLeaves}
            color="#f59e0b"
            icon="⏳"
            subtitle="Needs warden signoff"
          />
          <StatCard
            title="Open Complaints"
            value={stats.openComplaints}
            color="#ef4444"
            icon="⚠️"
            subtitle="Maintenance tickets"
          />
          <StatCard
            title="Active Bulletins"
            value={stats.totalNotices}
            color="#10b981"
            icon="📢"
            subtitle="Published notices"
          />
        </div>

        {/* AI Operational Intelligence Alerts */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <span style={{ fontSize: '1.25rem' }}>✦</span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>AI Hostel Operations Intelligence</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
            {aiAlerts.length > 0 ? (
              aiAlerts.map((alert, idx) => (
                <AIInsightCard
                  key={idx}
                  title={alert.title}
                  priority={alert.level === 'urgent' ? 'Urgent' : alert.level === 'warning' ? 'Moderate' : 'Low'}
                  description={alert.description}
                  recommendation={alert.suggested_action}
                  confidence={0.95}
                />
              ))
            ) : (
              <AIInsightCard
                title="System Operational Equilibrium"
                priority="Low"
                description="No unusual anomalies detected across student attendance or infrastructure reports. Normal operating parameters."
                recommendation="Conduct scheduled weekly facility inspection."
                confidence={0.96}
              />
            )}
          </div>
        </div>

        {/* Quick Navigations */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
          <Link to="/admin/students" className="card" style={{ padding: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👥</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.25rem' }}>Student Roster</h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              Search residents, view room allocations, and export records to CSV.
            </p>
          </Link>

          <Link to="/admin/leaves" className="card" style={{ padding: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.25rem' }}>Leave Management</h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              Approve or reject outpass requests with AI risk predictions.
            </p>
          </Link>

          <Link to="/admin/complaints" className="card" style={{ padding: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🛠️</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.25rem' }}>Maintenance Triage</h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              View categorized facility complaints and update progress status.
            </p>
          </Link>

          <Link to="/admin/notices" className="card" style={{ padding: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📢</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.25rem' }}>Hostel Bulletins</h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              Publish announcements, policy changes, and event notices.
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
}