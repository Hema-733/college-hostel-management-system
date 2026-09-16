// frontend/src/pages/StudentDashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { getStudentInsights } from '../services/aiService';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import AIInsightCard from '../components/AIInsightCard';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  ClockIcon,
  LeaveIcon,
  ComplaintIcon,
  CheckCircleIcon,
  NoticeIcon,
  ProfileIcon,
  ArrowUpRightIcon,
  CpuIcon
} from '../components/Icons';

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
      <DashboardLayout title="Student Resident Portal">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <LoadingSpinner />
        </div>
      </DashboardLayout>
    );
  }

  const student = dashboardData?.student || user;
  const stats = dashboardData?.stats || {
    totalLeaves: 0,
    pendingLeaves: 0,
    approvedLeaves: 0,
    totalComplaints: 0,
    openComplaints: 0
  };
  const notices = dashboardData?.recentNotices || [];

  return (
    <DashboardLayout
      title={`Welcome back, ${student.name || 'Resident'}`}
      subtitle={`Hostel Resident Portal • Enrollment: ${student.enrollment_no || 'ENR2024001'} • Room ${student.room_number || '101'}`}
    >
      {/* Top Banner with Quick Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <span className="badge badge-ai" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}>
            Room {student.room_number || '101'} • Term Status: Active Resident
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/student/leave" className="btn btn-primary" style={{ borderRadius: 'var(--radius-pill)' }}>
            <LeaveIcon size={16} />
            Apply Outpass
          </Link>
          <Link to="/student/complaint" className="btn btn-secondary" style={{ borderRadius: 'var(--radius-pill)' }}>
            <ComplaintIcon size={16} />
            Report Issue
          </Link>
        </div>
      </div>

      {/* Main Stats Row matching Reference */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
        <StatCard
          title="Pending Outpasses"
          value={stats.pendingLeaves}
          color="#ff7675"
          icon={<ClockIcon size={18} />}
          subtitle="Awaiting warden authorization"
        />
        <StatCard
          title="Approved Outpasses"
          value={stats.approvedLeaves || 0}
          color="#5648e5"
          icon={<LeaveIcon size={18} />}
          subtitle="Processed outpasses"
        />
        <StatCard
          title="Open Complaints"
          value={stats.openComplaints}
          color="#f59e0b"
          icon={<ComplaintIcon size={18} />}
          subtitle="Active facility requests"
        />
        <StatCard
          title="Total Resolved"
          value={(stats.totalComplaints || 0) - (stats.openComplaints || 0)}
          color="#10b981"
          icon={<CheckCircleIcon size={18} />}
          subtitle="Completed maintenance"
        />
      </div>

      {/* 2-Column Section: AI Intelligence & Reference Hero Card */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.75rem' }}>
        {/* AI Personalized Tips & Insights */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CpuIcon size={16} />
            </div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '700' }}>Personalized Facility Guidance</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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
                title="Operational Facility Advisory"
                category="Hostel Life"
                priority="Low"
                confidence={0.93}
                description="Quiet study hours commence nightly at 10:00 PM. High-speed 5GHz access points are active across all resident floors. Contact administration for urgent medical escorts."
              />
            )}
          </div>
        </div>

        {/* Reference Image Right Column Hero Accent Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card-ref-hero-dark">
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.8, fontWeight: 700 }}>
              Term Summary
            </span>
            <div style={{ margin: '1rem 0' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800 }}>98%</div>
              <p style={{ fontSize: '0.82rem', opacity: 0.85 }}>Attendance & Hostel Compliance Score</p>
            </div>
            <div style={{ padding: '0.75rem', background: 'rgba(255, 255, 255, 0.1)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between' }}>
              <span>Curfew Time</span>
              <strong>10:00 PM</strong>
            </div>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Quick Navigation
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem' }}>
              <Link to="/student/leave" className="sidebar-link" style={{ background: 'var(--surface-secondary)', color: 'var(--text-main)' }}>
                <LeaveIcon size={16} color="var(--primary)" />
                <span style={{ fontSize: '0.85rem' }}>Request Leave / Outpass</span>
              </Link>
              <Link to="/student/complaint" className="sidebar-link" style={{ background: 'var(--surface-secondary)', color: 'var(--text-main)' }}>
                <ComplaintIcon size={16} color="var(--primary)" />
                <span style={{ fontSize: '0.85rem' }}>Lodge Facility Ticket</span>
              </Link>
              <Link to="/student/profile" className="sidebar-link" style={{ background: 'var(--surface-secondary)', color: 'var(--text-main)' }}>
                <ProfileIcon size={16} color="var(--primary)" />
                <span style={{ fontSize: '0.85rem' }}>View Resident Profile</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Bulletins Table / List */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <NoticeIcon size={16} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Hostel Bulletin Board</h3>
          </div>

          <Link to="/student/notices" style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: '700', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            View All Announcements
            <ArrowUpRightIcon size={14} />
          </Link>
        </div>

        {notices.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No official bulletins posted at this time.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {notices.map((n) => (
              <div
                key={n.id}
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--surface-secondary)',
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem' }}>
                  <strong style={{ fontSize: '0.92rem', color: 'var(--text-main)' }}>{n.title}</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--surface)', padding: '0.15rem 0.5rem', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border)' }}>
                    {new Date(n.created_at || Date.now()).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  {n.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}