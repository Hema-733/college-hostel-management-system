// frontend/src/components/Navbar.jsx
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  DashboardIcon,
  LeaveIcon,
  ComplaintIcon,
  NoticeIcon,
  ProfileIcon,
  UsersIcon,
  BuildingIcon,
  LogoutIcon
} from './Icons';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role = localStorage.getItem('role') || (user?.email?.includes('admin') ? 'admin' : 'student');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    navigate('/login');
  };

  const studentLinks = [
    { to: '/student/dashboard', label: 'Dashboard', icon: <DashboardIcon size={16} /> },
    { to: '/student/leave', label: 'Outpasses', icon: <LeaveIcon size={16} /> },
    { to: '/student/complaint', label: 'Maintenance', icon: <ComplaintIcon size={16} /> },
    { to: '/student/notices', label: 'Notices', icon: <NoticeIcon size={16} /> },
    { to: '/student/profile', label: 'Profile', icon: <ProfileIcon size={16} /> }
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Overview', icon: <DashboardIcon size={16} /> },
    { to: '/admin/students', label: 'Students', icon: <UsersIcon size={16} /> },
    { to: '/admin/leaves', label: 'Leaves', icon: <LeaveIcon size={16} /> },
    { to: '/admin/complaints', label: 'Complaints', icon: <ComplaintIcon size={16} /> },
    { to: '/admin/notices', label: 'Notices', icon: <NoticeIcon size={16} /> }
  ];

  const links = role === 'admin' ? adminLinks : studentLinks;

  return (
    <header className="navbar" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0.75rem 2rem' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to={role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none', color: 'var(--text-main)', fontWeight: 700 }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BuildingIcon size={18} color="#ffffff" />
          </div>
          <span>HostelSync</span>
          <span style={{ color: 'var(--primary)', fontSize: '0.8em', fontWeight: 700 }}>AI</span>
        </Link>

        <nav style={{ display: 'flex', gap: '0.5rem' }}>
          {links.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.85rem',
                  borderRadius: 'var(--radius-pill)',
                  textDecoration: 'none',
                  fontSize: '0.85rem',
                  fontWeight: isActive ? 700 : 500,
                  background: isActive ? 'var(--primary-light)' : 'transparent',
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)'
                }}
              >
                {link.icon}
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            {user?.name || (role === 'admin' ? 'Administrator' : 'Resident')}
          </span>
          <button
            onClick={handleLogout}
            className="btn btn-secondary btn-sm"
            title="Sign out of system"
          >
            <LogoutIcon size={14} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
