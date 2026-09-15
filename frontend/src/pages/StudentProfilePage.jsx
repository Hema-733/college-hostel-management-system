// frontend/src/pages/StudentProfilePage.jsx
import React, { useState, useEffect } from 'react';
import API from '../services/api';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';

export default function StudentProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const studentId = user?.id;

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await API.get(`/student/profile?student_id=${studentId}`);
      if (res.data.success && res.data.data) {
        setProfile(res.data.data);
        setFormData({
          name: res.data.data.name || '',
          phone: res.data.data.phone || ''
        });
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await API.put('/api/student/profile', {
        student_id: studentId,
        ...formData
      });
      if (res.data.success) {
        setMessage('Profile updated successfully!');
        setProfile(prev => ({ ...prev, ...formData }));
        setIsEditing(false);
        // Update user in localStorage
        localStorage.setItem('user', JSON.stringify({ ...user, ...formData }));
      }
    } catch (err) {
      setMessage('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <Navbar />
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: '800' }}>Resident Student Profile</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              View and manage your hostel enrollment, contact, and room allocation details
            </p>
          </div>

          {message && (
            <div
              style={{
                padding: '0.85rem 1.25rem',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1.5rem',
                backgroundColor: 'var(--success-bg)',
                color: 'var(--success)',
                border: '1px solid #a7f3d0',
                fontWeight: '500'
              }}
            >
              {message}
            </div>
          )}

          <div className="card" style={{ padding: '2rem' }}>
            {/* Header info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border)' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'var(--ai-gradient)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.75rem',
                  fontWeight: '700'
                }}
              >
                {(profile?.name || 'U').charAt(0).toUpperCase()}
              </div>

              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: '700' }}>{profile?.name}</h2>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem' }}>
                  <span className="badge badge-ai">Room {profile?.room_number || '101'}</span>
                  <span className="badge badge-approved">Active Resident</span>
                </div>
              </div>
            </div>

            {!isEditing ? (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Email</label>
                    <div style={{ fontWeight: '600', marginTop: '0.2rem' }}>{profile?.email}</div>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Enrollment No.</label>
                    <div style={{ fontWeight: '600', marginTop: '0.2rem' }}>{profile?.enrollment_no || 'ENR2024001'}</div>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Phone</label>
                    <div style={{ fontWeight: '600', marginTop: '0.2rem' }}>{profile?.phone || 'Not provided'}</div>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Assigned Room</label>
                    <div style={{ fontWeight: '600', marginTop: '0.2rem' }}>Room {profile?.room_number || '101'}</div>
                  </div>
                </div>

                <button onClick={() => setIsEditing(true)} className="btn btn-primary">
                  ✏️ Edit Profile Info
                </button>
              </div>
            ) : (
              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="form-input"
                    placeholder="9876543210"
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <button type="submit" disabled={saving} className="btn btn-primary">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button type="button" onClick={() => setIsEditing(false)} className="btn btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}