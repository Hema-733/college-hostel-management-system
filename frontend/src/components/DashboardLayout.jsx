// frontend/src/components/DashboardLayout.jsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  DashboardIcon,
  LeaveIcon,
  ComplaintIcon,
  NoticeIcon,
  ProfileIcon,
  UsersIcon,
  BuildingIcon,
  SearchIcon,
  LogoutIcon
} from './Icons';

export default function DashboardLayout({ title, subtitle, children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentDateTime, setCurrentDateTime] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role = localStorage.getItem('role') || (user?.email?.includes('admin') ? 'admin' : 'student');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options = {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      };
      setCurrentDateTime(now.toLocaleString('en-US', options));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    navigate('/login');
  };

  const studentLinks = [
    { to: '/student/dashboard', label: 'Dashboard', icon: <DashboardIcon size={18} /> },
    { to: '/student/leave', label: 'Outpasses & Leaves', icon: <LeaveIcon size={18} /> },
    { to: '/student/complaint', label: 'Maintenance Tickets', icon: <ComplaintIcon size={18} /> },
    { to: '/student/notices', label: 'Bulletins & Notices', icon: <NoticeIcon size={18} /> },
    { to: '/student/profile', label: 'Resident Profile', icon: <ProfileIcon size={18} /> }
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Overview & Telemetry', icon: <DashboardIcon size={18} /> },
    { to: '/admin/students', label: 'Resident Directory', icon: <UsersIcon size={18} /> },
    { to: '/admin/leaves', label: 'Leave Approvals', icon: <LeaveIcon size={18} /> },
    { to: '/admin/complaints', label: 'Complaints Desk', icon: <ComplaintIcon size={18} /> },
    { to: '/admin/notices', label: 'Notice Broadcaster', icon: <NoticeIcon size={18} /> }
  ];

  const links = role === 'admin' ? adminLinks : studentLinks;

  return (
    <div className="dashboard-layout">
      {/* Reference Sidebar */}
      <aside className="sidebar">
        <Link to={role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <BuildingIcon size={22} color="#ffffff" />
          </div>
          <div className="sidebar-brand-text">
            HostelSync
            <span className="sidebar-brand-badge">AI</span>
          </div>
        </Link>

        <nav className="sidebar-nav">
          {links.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-info-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: '600', color: '#ffffff' }}>Hostel System</span>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }}></span>
            </div>
            <span style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.75rem' }}>
              {role === 'admin' ? 'Administration Portal' : `Room ${user?.room_number || '101'} • Active`}
            </span>
          </div>

          <button onClick={handleLogout} className="sidebar-logout-btn" title="Sign out of system">
            <LogoutIcon size={18} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="dashboard-main">
        {/* Reference Top Header */}
        <header className="top-header">
          <div className="top-header-title-group">
            <h1>{title || 'Dashboard'}</h1>
            <p className="top-header-subtitle">
              {subtitle || currentDateTime || 'Hostel Operations Portal'}
            </p>
          </div>

          <div className="top-header-actions">
            <div className="header-search-bar">
              <SearchIcon size={16} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="Search portal records..."
                className="header-search-input"
              />
            </div>

            <Link
              to={role === 'admin' ? '/admin/notices' : '/student/notices'}
              className="header-icon-btn"
              title="Official Bulletins"
            >
              <NoticeIcon size={18} />
              <span className="header-icon-badge"></span>
            </Link>

            <div className="header-user-chip">
              <div className="header-user-avatar">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-main)', lineHeight: 1.1 }}>
                  {user?.name || (role === 'admin' ? 'Chief Warden' : 'Resident')}
                </span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                  {role === 'admin' ? 'Administrator' : `Room ${user?.room_number || '101'}`}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Slot Content */}
        <main className="dashboard-content">
          {children}
        </main>
      </div>
    </div>
  );
}
