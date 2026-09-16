// frontend/src/pages/AdminDashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import AIInsightCard from '../components/AIInsightCard';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  UsersIcon,
  ClockIcon,
  ComplaintIcon,
  BuildingIcon,
  CpuIcon,
  LeaveIcon,
  NoticeIcon,
  ShieldIcon
} from '../components/Icons';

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
      <DashboardLayout title="Warden Operations Telemetry">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <LoadingSpinner />
        </div>
      </DashboardLayout>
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
    <DashboardLayout
      title="Hostel Operations Telemetry"
      subtitle="Real-time administrative telemetry, occupancy tracking, and automated anomaly monitoring"
    >
      {/* Top Banner with Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span className="badge badge-ai" style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
            <ShieldIcon size={14} />
            Chief Warden Desk • System Online
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/admin/leaves" className="btn btn-primary" style={{ borderRadius: 'var(--radius-pill)' }}>
            <LeaveIcon size={16} />
            Process Leaves ({stats.pendingLeaves})
          </Link>
          <Link to="/admin/complaints" className="btn btn-secondary" style={{ borderRadius: 'var(--radius-pill)' }}>
            <ComplaintIcon size={16} />
            Triage Desk ({stats.openComplaints})
          </Link>
        </div>
      </div>

      {/* Primary Stats Grid matching Reference */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
        <StatCard
          title="Registered Residents"
          value={stats.totalStudents}
          color="#5648e5"
          icon={<UsersIcon size={18} />}
          subtitle="Enrolled hostel directory"
        />
        <StatCard
          title="Pending Outpasses"
          value={stats.pendingLeaves}
          color="#ff7675"
          icon={<ClockIcon size={18} />}
          subtitle="Awaiting authorization"
        />
        <StatCard
          title="Open Maintenance"
          value={stats.openComplaints}
          color="#f59e0b"
          icon={<ComplaintIcon size={18} />}
          subtitle="Active facility repairs"
        />
        <StatCard
          title="Total Rooms Allocated"
          value={stats.totalRooms || 3}
          color="#10b981"
          icon={<BuildingIcon size={18} />}
          subtitle="Blocks A & B capacity"
        />
      </div>

      {/* 2-Column Section: Operational Intelligence & Reference Dark Hero Card */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.75rem' }}>
        {/* AI Operational Intelligence Alerts */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CpuIcon size={16} />
            </div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '700' }}>Administrative Intelligence & Alerts</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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

        {/* Reference Image Right Column Dark Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card-ref-hero-dark">
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.8, fontWeight: 700 }}>
              Occupancy Telemetry
            </span>
            <div style={{ margin: '1rem 0' }}>
              <div style={{ fontSize: '2.25rem', fontWeight: 800 }}>88%</div>
              <p style={{ fontSize: '0.82rem', opacity: 0.85 }}>Hostel Capacity Utilization</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: 'rgba(255, 255, 255, 0.1)', borderRadius: 'var(--radius-sm)' }}>
                <span>Staff On Duty:</span>
                <strong>Chief Warden Desk</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: 'rgba(255, 255, 255, 0.1)', borderRadius: 'var(--radius-sm)' }}>
                <span>Emergency Contact:</span>
                <strong>Security Ext. 104</strong>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Warden Workflows
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem' }}>
              <Link to="/admin/students" className="sidebar-link" style={{ background: 'var(--surface-secondary)', color: 'var(--text-main)' }}>
                <UsersIcon size={16} color="var(--primary)" />
                <span style={{ fontSize: '0.85rem' }}>Resident Roster & CSV</span>
              </Link>
              <Link to="/admin/leaves" className="sidebar-link" style={{ background: 'var(--surface-secondary)', color: 'var(--text-main)' }}>
                <LeaveIcon size={16} color="var(--primary)" />
                <span style={{ fontSize: '0.85rem' }}>Authorize Leave Requests</span>
              </Link>
              <Link to="/admin/complaints" className="sidebar-link" style={{ background: 'var(--surface-secondary)', color: 'var(--text-main)' }}>
                <ComplaintIcon size={16} color="var(--primary)" />
                <span style={{ fontSize: '0.85rem' }}>Manage Facility Repairs</span>
              </Link>
              <Link to="/admin/notices" className="sidebar-link" style={{ background: 'var(--surface-secondary)', color: 'var(--text-main)' }}>
                <NoticeIcon size={16} color="var(--primary)" />
                <span style={{ fontSize: '0.85rem' }}>Broadcast Circulars</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Operational Module Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
        <Link to="/admin/students" className="card" style={{ padding: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
            <UsersIcon size={20} />
          </div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.35rem' }}>Student Roster</h3>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            Access resident records, manage quarter allocations, and export data.
          </p>
        </Link>

        <Link to="/admin/leaves" className="card" style={{ padding: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--accent-coral-light)', color: 'var(--accent-coral)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
            <LeaveIcon size={20} />
          </div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.35rem' }}>Leave Approvals</h3>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            Review outpass applications with automated policy risk scores.
          </p>
        </Link>

        <Link to="/admin/complaints" className="card" style={{ padding: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
            <ComplaintIcon size={20} />
          </div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.35rem' }}>Facility Triage</h3>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            Monitor technician assignments and progress on reported repairs.
          </p>
        </Link>

        <Link to="/admin/notices" className="card" style={{ padding: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
            <NoticeIcon size={20} />
          </div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.35rem' }}>Circular Broadcaster</h3>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            Issue hostel bulletins, inspection notices, and quiet hour schedules.
          </p>
        </Link>
      </div>
    </DashboardLayout>
  );
}