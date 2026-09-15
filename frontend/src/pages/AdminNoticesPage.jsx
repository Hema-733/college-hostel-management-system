// frontend/src/pages/AdminNoticesPage.jsx
import React, { useState, useEffect } from 'react';
import API from '../services/api';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminNoticesPage() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const adminId = user?.id || 1;

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const res = await API.get('/admin/notices');
      if (res.data.success) {
        setNotices(res.data.data);
      }
    } catch (err) {
      console.error('Error loading notices:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      const res = await API.post('/admin/notice', {
        title: formData.title,
        description: formData.description,
        created_by: adminId
      });
      if (res.data.success) {
        setMessage('Notice published successfully!');
        setFormData({ title: '', description: '' });
        fetchNotices();
      }
    } catch (err) {
      setMessage('Error creating notice');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (noticeId) => {
    if (!window.confirm('Delete this bulletin notice?')) return;
    try {
      const res = await API.delete(`/admin/notice/${noticeId}`);
      if (res.data.success) {
        setMessage('Notice deleted successfully.');
        fetchNotices();
      }
    } catch (err) {
      setMessage('Failed to delete notice');
    }
  };

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800' }}>Hostel Notice Board Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Publish announcements, maintenance alerts, and hostel policies to all resident students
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

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginBottom: '2.5rem' }}>
          {/* Post Notice Form */}
          <div className="card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem' }}>
              Publish Notice
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Notice Headline</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Water Tank Cleaning Schedule, Annual Sports Day"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Notice Content</label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Provide detailed instructions or information for resident students..."
                  className="form-textarea"
                  required
                />
              </div>

              <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                {submitting ? 'Publishing...' : '📢 Broadcast Notice'}
              </button>
            </form>
          </div>

          {/* Active Notices List */}
          <div className="card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem' }}>
              Published Notices ({notices.length})
            </h2>

            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                <LoadingSpinner />
              </div>
            ) : notices.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                No notices published yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '400px', overflowY: 'auto' }}>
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
                      <strong style={{ fontSize: '0.95rem' }}>{n.title}</strong>
                      <button
                        onClick={() => handleDelete(n.id)}
                        className="btn btn-danger btn-sm"
                        style={{ padding: '0.2rem 0.5rem' }}
                      >
                        Delete
                      </button>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '0.5rem' }}>
                      {n.description}
                    </p>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Posted: {new Date(n.created_at || Date.now()).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}