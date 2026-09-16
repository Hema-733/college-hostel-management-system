// frontend/src/pages/AdminNoticesPage.jsx
import React, { useState, useEffect } from 'react';
import API from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { NoticeIcon, ClockIcon } from '../components/Icons';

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
        setMessage('Notice broadcasted successfully.');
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
    if (!window.confirm('Are you sure you want to retract this bulletin?')) return;
    try {
      const res = await API.delete(`/admin/notice/${noticeId}`);
      if (res.data.success) {
        setMessage('Notice removed successfully.');
        fetchNotices();
      }
    } catch (err) {
      setMessage('Failed to delete notice');
    }
  };

  return (
    <DashboardLayout
      title="Hostel Circulars & Bulletins"
      subtitle="Publish official notices, maintenance alerts, and hostel policies to all resident students"
    >
      {message && (
        <div
          style={{
            padding: '0.85rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.5rem',
            backgroundColor: 'var(--success-bg)',
            color: 'var(--success)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            fontWeight: '500'
          }}
        >
          {message}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '1.75rem', marginBottom: '2.5rem' }}>
        {/* Post Notice Form */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <NoticeIcon size={18} />
            </div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '700' }}>
              Publish Announcement
            </h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Circular Headline</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Water Tank Maintenance, Fire Drill Schedule"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Detailed Announcement Content</label>
              <textarea
                rows={5}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Provide full instructions, affected hostel wings, and timelines..."
                className="form-textarea"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.75rem', borderRadius: 'var(--radius-pill)' }}
            >
              {submitting ? 'Broadcasting...' : 'Publish Bulletin'}
            </button>
          </form>
        </div>

        {/* Published Notices List */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '1.25rem' }}>
            Active Published Circulars
          </h3>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
              <LoadingSpinner />
            </div>
          ) : notices.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No bulletins currently published.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '540px', overflowY: 'auto', paddingRight: '0.25rem' }}>
              {notices.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: '1.25rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface-secondary)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                    <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>{n.title}</strong>
                    <button
                      onClick={() => handleDelete(n.id)}
                      className="btn btn-secondary btn-sm"
                      style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)', padding: '0.2rem 0.6rem', fontSize: '0.72rem' }}
                      title="Retract circular"
                    >
                      Delete
                    </button>
                  </div>

                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '0.65rem' }}>
                    {n.description}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                    <ClockIcon size={12} />
                    <span>Posted {new Date(n.created_at || Date.now()).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}