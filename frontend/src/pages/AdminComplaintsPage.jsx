// frontend/src/pages/AdminComplaintsPage.jsx
import React, { useState, useEffect } from 'react';
import API from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(null);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await API.get('/admin/complaints');
      if (res.data.success) {
        setComplaints(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (complaintId, newStatus) => {
    setStatusUpdating(complaintId);
    try {
      const res = await API.put(`/admin/complaint/${complaintId}/status`, { status: newStatus });
      if (res.data.success) {
        setMessage(`Complaint ticket #${complaintId} marked as ${newStatus}.`);
        fetchComplaints();
      }
    } catch (err) {
      setMessage('Failed to update complaint status');
    } finally {
      setStatusUpdating(null);
    }
  };

  const getAITriageDetails = (c) => {
    const text = `${c.title} ${c.description}`.toLowerCase();
    if (/water|pipe|leak|tap|drain/i.test(text)) {
      return {
        category: 'Plumbing',
        priority: 'High',
        badge: 'badge-coral',
        solution: 'Replace washers / seal pipe joint',
        eta: '12-24h'
      };
    }
    if (/light|switch|fan|power|wire|spark/i.test(text)) {
      return {
        category: 'Electrical',
        priority: /spark|smoke/i.test(text) ? 'Urgent' : 'Medium',
        badge: /spark|smoke/i.test(text) ? 'badge-danger' : 'badge-warning',
        solution: 'Electrician replacement of switch/regulator',
        eta: '2-12h'
      };
    }
    if (/wifi|internet|network/i.test(text)) {
      return {
        category: 'Network / Wi-Fi',
        priority: 'Medium',
        badge: 'badge-info',
        solution: 'Reset floor repeater & rebind MAC address',
        eta: '6-12h'
      };
    }
    return {
      category: 'General Facility',
      priority: 'Low',
      badge: 'badge-approved',
      solution: 'Maintenance staff onsite inspection',
      eta: '24-48h'
    };
  };

  const filteredComplaints = complaints.filter(c => {
    if (filter === 'all') return true;
    return c.status === filter;
  });

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'resolved':
        return <span className="badge badge-resolved">Resolved</span>;
      case 'in_progress':
        return <span className="badge badge-info">In Progress</span>;
      default:
        return <span className="badge badge-pending">Open</span>;
    }
  };

  return (
    <DashboardLayout
      title="Maintenance Complaints Desk"
      subtitle="Automated ticket triage, category diagnosis, and resolution workflow"
    >
      {/* Filters Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['all', 'open', 'in_progress', 'resolved'].map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`btn btn-sm ${filter === tab ? 'btn-primary' : 'btn-secondary'}`}
              style={{ textTransform: 'capitalize', borderRadius: 'var(--radius-pill)', padding: '0.45rem 1rem' }}
            >
              {tab.replace('_', ' ')} ({complaints.filter(c => tab === 'all' || c.status === tab).length})
            </button>
          ))}
        </div>

        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          {filteredComplaints.length} ticket(s) under review
        </span>
      </div>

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

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <LoadingSpinner />
        </div>
      ) : (
        <div className="card" style={{ padding: '1.5rem' }}>
          {filteredComplaints.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No facility tickets match the '{filter}' view.
            </div>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ticket ID</th>
                    <th>Resident / Quarter</th>
                    <th>Issue Subject</th>
                    <th>Automated Classification</th>
                    <th>Recommended Fix</th>
                    <th>Current Status</th>
                    <th>Status Update</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComplaints.map((c) => {
                    const ai = getAITriageDetails(c);
                    return (
                      <tr key={c.id}>
                        <td style={{ fontWeight: '600', color: 'var(--primary)' }}>#{c.id}</td>
                        <td>
                          <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{c.student?.name || `Student #${c.student_id}`}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            Room {c.student?.room_number || '101'}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: '600', color: 'var(--text-main)', fontSize: '0.88rem' }}>{c.title}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', maxWidth: '240px' }}>{c.description}</div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                            <span className={`badge ${ai.badge}`} style={{ fontSize: '0.7rem' }}>
                              {ai.category} • {ai.priority}
                            </span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-subtle)' }}>
                              Est: {ai.eta}
                            </span>
                          </div>
                        </td>
                        <td style={{ maxWidth: '200px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {ai.solution}
                        </td>
                        <td>{getStatusBadge(c.status)}</td>
                        <td>
                          <select
                            value={c.status}
                            disabled={statusUpdating === c.id}
                            onChange={(e) => handleStatusChange(c.id, e.target.value)}
                            className="form-select"
                            style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem', width: 'auto' }}
                          >
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}