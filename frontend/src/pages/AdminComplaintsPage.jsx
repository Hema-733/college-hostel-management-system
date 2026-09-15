// frontend/src/pages/AdminComplaintsPage.jsx
import React, { useState, useEffect } from 'react';
import API from '../services/api';
import Navbar from '../components/Navbar';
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
        setMessage(`Complaint #${complaintId} status changed to ${newStatus}`);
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
        badge: 'badge-high',
        solution: 'Replace washers / seal pipe joint',
        eta: '12-24h'
      };
    }
    if (/light|switch|fan|power|wire/i.test(text)) {
      return {
        category: 'Electrical',
        priority: 'Medium',
        badge: 'badge-medium',
        solution: 'Electrician replacement of switch/fixture',
        eta: '12-24h'
      };
    }
    if (/wifi|internet|network/i.test(text)) {
      return {
        category: 'Network / Wi-Fi',
        priority: 'Medium',
        badge: 'badge-info',
        solution: 'Reset floor repeater & rebind MAC',
        eta: '6-12h'
      };
    }
    return {
      category: 'General Facility',
      priority: 'Low',
      badge: 'badge-low',
      solution: 'Maintenance team physical audit',
      eta: '24-48h'
    };
  };

  const filteredComplaints = complaints.filter(c => {
    if (filter === 'all') return true;
    return c.status === filter;
  });

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: '800' }}>Hostel Complaints & Maintenance Triage</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              AI-assisted ticket routing, priority classification, and dispatch tracking
            </p>
          </div>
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

        {/* Filter buttons */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {['all', 'open', 'in_progress', 'resolved'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`btn btn-sm ${filter === status ? 'btn-primary' : 'btn-secondary'}`}
              style={{ textTransform: 'capitalize' }}
            >
              {status.replace('_', ' ')} ({complaints.filter(c => status === 'all' || c.status === status).length})
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <LoadingSpinner />
          </div>
        ) : (
          <div className="card" style={{ padding: '1.5rem' }}>
            {filteredComplaints.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                No complaints found matching status '{filter}'.
              </div>
            ) : (
              <div className="table-container">
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th>Ticket</th>
                      <th>Resident</th>
                      <th>Issue & Description</th>
                      <th>AI Classification & ETA</th>
                      <th>Suggested Resolution</th>
                      <th>Status Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredComplaints.map((c) => {
                      const triage = getAITriageDetails(c);
                      return (
                        <tr key={c.id}>
                          <td style={{ fontWeight: '600', color: 'var(--primary)' }}>#{c.id}</td>
                          <td>
                            <div style={{ fontWeight: '600' }}>{c.student?.name || `Student #${c.student_id}`}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              Room {c.student?.room_number || '101'}
                            </div>
                          </td>
                          <td style={{ maxWidth: '240px' }}>
                            <strong style={{ fontSize: '0.9rem' }}>{c.title}</strong>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                              {c.description}
                            </p>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                              <div style={{ display: 'flex', gap: '0.35rem' }}>
                                <span className="badge badge-ai" style={{ fontSize: '0.7rem' }}>
                                  {triage.category}
                                </span>
                                <span className={`badge ${triage.badge}`} style={{ fontSize: '0.7rem' }}>
                                  {triage.priority}
                                </span>
                              </div>
                              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                ⏱️ ETA: {triage.eta}
                              </span>
                            </div>
                          </td>
                          <td style={{ maxWidth: '200px', fontSize: '0.8rem', color: '#334155' }}>
                            💡 {triage.solution}
                          </td>
                          <td>
                            <select
                              value={c.status}
                              onChange={(e) => handleStatusChange(c.id, e.target.value)}
                              disabled={statusUpdating === c.id}
                              className="form-select"
                              style={{ width: 'auto', padding: '0.35rem 0.6rem', fontSize: '0.8rem' }}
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
      </main>
    </div>
  );
}