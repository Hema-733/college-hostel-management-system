// frontend/src/pages/StudentDashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { getStudentInsights } from '../services/aiService';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import AIInsightCard from '../components/AIInsightCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function StudentDashboardPage() {
  const [dashboardData, setDashboardData] = useState(null);
  const [aiInsights, setAiInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const studentId = user?.id;

  useEffect(() => {
    if (studentId) {
      loadDashboard();
    }
  }, [studentId]);

  const loadDashboard = async () => {
    try {
      const res = await API.get(`/student/dashboard/${studentId}`);
      if (res.data.success) {
        setDashboardData(res.data.data);

        // Fetch AI personalized insights
        const stats = res.data.data.stats;
        const aiRes = await getStudentInsights({
          name: res.data.data.student?.name || user?.name,
          pendingLeaves: stats.pendingLeaves,
          openComplaints: stats.openComplaints,
          room_number: res.data.data.student?.room_number
        });

        if (aiRes.success && aiRes.data?.insights) {
          setAiInsights(aiRes.data.insights);
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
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

  const student = dashboardData?.student || user;
  const stats = dashboardData?.stats || {
    totalLeaves: 0,
    pendingLeaves: 0,
    totalComplaints: 0,
    openComplaints: 0
  };
  const notices = dashboardData?.recentNotices || [];

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        {/* Welcome Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <h1 style={{ fontSize: '1.85rem', fontWeight: '800' }}>
                Hello, {student.name || 'Student'}! 👋
              </h1>
              <span className="badge badge-ai">Room {student.room_number || '101'}</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Hostel Resident Portal • Enrollment: <strong>{student.enrollment_no || 'ENR2024001'}</strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/student/leave" className="btn btn-primary">
              📝 Apply for Leave
            </Link>
            <Link to="/student/complaint" className="btn btn-ai">
              🛠️ Report Issue
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <StatCard
            title="Pending Leaves"
            value={stats.pendingLeaves}
            color="#f59e0b"
            icon="⏳"
            subtitle="Awaiting warden review"
          />
          <StatCard
            title="Total Leaves"
            value={stats.totalLeaves}
            color="#4f46e5"
            icon="📋"
            subtitle="All time requests"
          />
          <StatCard
            title="Open Complaints"
            value={stats.openComplaints}
            color="#ef4444"
            icon="⚠️"
            subtitle="Active facility tickets"
          />
          <StatCard
            title="Total Complaints"
            value={stats.totalComplaints}
            color="#10b981"
            icon="🛠️"
            subtitle="Lifetime reports"
          />
        </div>

        {/* AI Personalized Tips & Insights Section */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <span style={{ fontSize: '1.25rem' }}>✦</span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>AI Assistant Insights & Recommendations</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
            {aiInsights.length > 0 ? (
              aiInsights.map((insight, idx) => (
                <AIInsightCard
                  key={idx}
                  title={insight.title}
                  category={insight.category}
                  priority={insight.priority}
                  confidence={insight.confidence}
                  description={insight.description}
                />
              ))
            ) : (
              <AIInsightCard
                title="Proactive Hostel Intelligence"
                category="Hostel Life"
                priority="Low"
                confidence={0.93}
                description="Quiet study hours start at 10:00 PM. High-speed 5GHz Wi-Fi is active across Floor 1. Contact the warden desk for emergency medical assistance."
              />
            )}
          </div>
        </div>

        {/* Quick Actions & Recent Notices */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
          {/* Recent Notices */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700' }}>📢 Hostel Bulletin Notices</h3>
              <Link to="/student/notices" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>
                View All →
              </Link>
            </div>

            {notices.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No recent bulletin notices.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {notices.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      padding: '0.85rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--surface-secondary)',
                      border: '1px solid var(--border)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem' }}>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{n.title}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(n.created_at || Date.now()).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.825rem', color: '#475569', lineHeight: 1.4 }}>
                      {n.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Shortcuts */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '1rem' }}>⚡ Quick Operations</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link
                to="/student/leave"
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', padding: '0.85rem' }}
              >
                <span>📝</span>
                <div style={{ textAlign: 'left', marginLeft: '0.5rem' }}>
                  <div style={{ fontWeight: '600' }}>Request Outpass / Leave</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Submit dates & view approval likelihood</div>
                </div>
              </Link>

              <Link
                to="/student/complaint"
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', padding: '0.85rem' }}
              >
                <span>🛠️</span>
                <div style={{ textAlign: 'left', marginLeft: '0.5rem' }}>
                  <div style={{ fontWeight: '600' }}>Report Hostel Maintenance</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Auto-categorized by AI triage</div>
                </div>
              </Link>

              <Link
                to="/student/profile"
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', padding: '0.85rem' }}
              >
                <span>👤</span>
                <div style={{ textAlign: 'left', marginLeft: '0.5rem' }}>
                  <div style={{ fontWeight: '600' }}>Manage Resident Profile</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Update contact and view room allocation</div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}