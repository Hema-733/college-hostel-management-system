// frontend/src/components/Navbar.jsx
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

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
    { to: '/student/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/student/leave', label: 'Apply Leave', icon: '📝' },
    { to: '/student/complaint', label: 'Complaints', icon: '🛠️' },
    { to: '/student/notices', label: 'Notices', icon: '📢' },
    { to: '/student/profile', label: 'Profile', icon: '👤' }
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Overview', icon: '📊' },
    { to: '/admin/students', label: 'Students', icon: '👥' },
    { to: '/admin/leaves', label: 'Leaves', icon: '📋' },
    { to: '/admin/complaints', label: 'Complaints', icon: '🛠️' },
    { to: '/admin/notices', label: 'Notices', icon: '📢' }
  ];

  const links = role === 'admin' ? adminLinks : studentLinks;

  return (
    <header className="navbar">
      <div className="navbar-content">
        <Link to={role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} className="brand">
          <div className="brand-icon">🏨</div>
          <div>
            <span>HostelSync</span>
            <span style={{ color: '#7c3aed', marginLeft: '4px', fontSize: '0.85em' }}>AI</span>
          </div>
        </Link>

        <nav className="nav-links">
          {links.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`nav-link ${isActive ? 'active' : ''}`}
              >
                <span style={{ marginRight: '4px' }}>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'var(--surface-secondary)',
              padding: '0.35rem 0.75rem',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.8rem'
            }}
          >
            <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>
              {user?.name || (role === 'admin' ? 'Administrator' : 'Resident')}
            </span>
            <span className={`badge ${role === 'admin' ? 'badge-ai' : 'badge-open'}`} style={{ padding: '0.15rem 0.5rem', fontSize: '0.7rem' }}>
              {role}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="btn btn-secondary btn-sm"
            title="Sign out of system"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
