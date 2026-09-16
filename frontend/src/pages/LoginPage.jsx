// frontend/src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { BuildingIcon, ProfileIcon, ShieldIcon } from '../components/Icons';

export default function LoginPage() {
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = role === 'admin' ? '/auth/login-admin' : '/auth/login';
      const response = await API.post(endpoint, { email, password });

      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        const userData = response.data.student || response.data.admin;
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('role', role);

        if (role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/student/dashboard');
        }
      } else {
        setError(response.data.message || 'Login failed. Please verify credentials.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole === 'admin') {
      setEmail('admin@college.com');
      setPassword('admin123');
    } else {
      setEmail('test@college.com');
      setPassword('test123');
    }
    setError('');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-app)', padding: '1.5rem' }}>
      <div className="card" style={{ maxWidth: '440px', width: '100%', padding: '2.5rem', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border)' }}>
        {/* Brand header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--primary)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
              boxShadow: '0 8px 20px var(--primary-glow)'
            }}
          >
            <BuildingIcon size={26} color="#ffffff" />
          </div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: '800', color: 'var(--text-main)' }}>HostelSync AI</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            College Hostel Operations & Resident Portal
          </p>
        </div>

        {/* Role Toggle Switch */}
        <div
          style={{
            display: 'flex',
            backgroundColor: 'var(--surface-secondary)',
            padding: '4px',
            borderRadius: 'var(--radius-pill)',
            marginBottom: '1.5rem',
            border: '1px solid var(--border)'
          }}
        >
          <button
            type="button"
            onClick={() => { setRole('student'); setError(''); }}
            style={{
              flex: 1,
              padding: '0.55rem',
              border: 'none',
              borderRadius: 'var(--radius-pill)',
              fontWeight: '600',
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
              backgroundColor: role === 'student' ? 'var(--primary)' : 'transparent',
              color: role === 'student' ? '#ffffff' : 'var(--text-muted)',
              boxShadow: role === 'student' ? '0 2px 8px var(--primary-glow)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            <ProfileIcon size={14} color={role === 'student' ? '#ffffff' : 'var(--text-muted)'} />
            Resident Student
          </button>
          <button
            type="button"
            onClick={() => { setRole('admin'); setError(''); }}
            style={{
              flex: 1,
              padding: '0.55rem',
              border: 'none',
              borderRadius: 'var(--radius-pill)',
              fontWeight: '600',
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
              backgroundColor: role === 'admin' ? 'var(--primary)' : 'transparent',
              color: role === 'admin' ? '#ffffff' : 'var(--text-muted)',
              boxShadow: role === 'admin' ? '0 2px 8px var(--primary-glow)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            <ShieldIcon size={14} color={role === 'admin' ? '#ffffff' : 'var(--text-muted)'} />
            Administrator
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.25rem',
              backgroundColor: 'var(--danger-bg)',
              color: 'var(--danger)',
              fontSize: '0.85rem',
              border: '1px solid rgba(239, 68, 68, 0.2)'
            }}
          >
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={role === 'admin' ? 'admin@college.com' : 'test@college.com'}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="form-input"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem', fontSize: '0.92rem', borderRadius: 'var(--radius-pill)' }}
          >
            {loading ? 'Authenticating...' : `Sign in as ${role === 'admin' ? 'Warden' : 'Student'}`}
          </button>
        </form>

        {/* Demo Fast Fill Buttons */}
        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '700' }}>
            Quick Demo Credentials
          </span>
          <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.65rem' }}>
            <button
              type="button"
              onClick={() => fillDemoCredentials('student')}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, fontSize: '0.78rem', borderRadius: 'var(--radius-pill)' }}
            >
              Student Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemoCredentials('admin')}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, fontSize: '0.78rem', borderRadius: 'var(--radius-pill)' }}
            >
              Warden Demo
            </button>
          </div>
        </div>

        {/* Register Link */}
        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Don't have an account yet?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>
            Register Resident
          </Link>
        </div>
      </div>
    </div>
  );
}