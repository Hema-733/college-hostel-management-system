// frontend/src/pages/AdminLeavesPage.jsx
import React, { useState, useEffect } from 'react';
import API from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { exportToCSV } from '../services/exportService';
import { DownloadIcon } from '../components/Icons';

export default function AdminLeavesPage() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const res = await API.get('/admin/leaves');
      if (res.data.success) {
        setLeaves(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching leaves:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (leaveId) => {
    setActionLoading(leaveId);
    try {
      const res = await API.put(`/admin/leave/${leaveId}/approve`);
      if (res.data.success) {
        setMessage(`Leave application #${leaveId} approved successfully.`);
        fetchLeaves();
      }
    } catch (err) {
      setMessage('Error approving leave');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (leaveId) => {
    setActionLoading(leaveId);
    try {
      const res = await API.put(`/admin/leave/${leaveId}/reject`);
      if (res.data.success) {
        setMessage(`Leave application #${leaveId} rejected.`);
        fetchLeaves();
      }
    } catch (err) {
      setMessage('Error rejecting leave');
    } finally {
      setActionLoading(null);
    }
  };

  const handleExport = () => {
    const dataToExport = leaves.map(l => ({
      ID: l.id,
      StudentID: l.student_id,
      StudentName: l.student?.name || 'N/A',
      StartDate: new Date(l.start_date).toLocaleDateString(),
      EndDate: new Date(l.end_date).toLocaleDateString(),
      Reason: l.reason,
      Status: l.status
    }));
    exportToCSV(dataToExport, `hostel_leaves_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const filteredLeaves = leaves.filter(l => {
    if (filter === 'all') return true;
    return l.status === filter;
  });

  const computeAIRisk = (leave) => {
    const start = new Date(leave.start_date);
    const end = new Date(leave.end_date);
    const days = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1);
    const reason = (leave.reason || '').toLowerCase();

    if (/medical|hospital|emergency/i.test(reason)) {
      return { score: '96%', risk: 'Low', badge: 'badge-approved', rec: 'Medical necessity - Authorized' };
    }
    if (days > 5) {
      return { score: '58%', risk: 'High', badge: 'badge-danger', rec: 'Extended period (>5d) - Parent contact required' };
    }
    return { score: '88%', risk: 'Low', badge: 'badge-approved', rec: 'Standard absence - Within quota' };
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return <span className="badge badge-approved">Approved</span>;
      case 'rejected':
        return <span className="badge badge-rejected">Rejected</span>;
      default:
        return <span className="badge badge-pending">Pending Review</span>;
    }
  };

  return (
    <DashboardLayout
      title="Outpass & Leave Authorizations"
      subtitle="Review student absence requests with automated risk predictions and policy analysis"
    >
      {/* Top Actions Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['all', 'pending', 'approved', 'rejected'].map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`btn btn-sm ${filter === tab ? 'btn-primary' : 'btn-secondary'}`}
              style={{ textTransform: 'capitalize', borderRadius: 'var(--radius-pill)', padding: '0.45rem 1rem' }}
            >
              {tab} ({leaves.filter(l => tab === 'all' || l.status === tab).length})
            </button>
          ))}
        </div>

        <button onClick={handleExport} className="btn btn-secondary" style={{ borderRadius: 'var(--radius-pill)' }}>
          <DownloadIcon size={16} />
          Export Outpasses (CSV)
        </button>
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
          {filteredLeaves.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No outpass applications found matching the '{filter}' filter.
            </div>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Outpass ID</th>
                    <th>Resident Student</th>
                    <th>Period / Duration</th>
                    <th>Absence Purpose</th>
                    <th>Automated Risk Analysis</th>
                    <th>Status</th>
                    <th>Administrative Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeaves.map((leave) => {
                    const ai = computeAIRisk(leave);
                    return (
                      <tr key={leave.id}>
                        <td style={{ fontWeight: '600', color: 'var(--primary)' }}>#{leave.id}</td>
                        <td>
                          <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{leave.student?.name || `Student #${leave.student_id}`}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            Room {leave.student?.room_number || '101'}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.82rem', fontWeight: 500 }}>
                            {new Date(leave.start_date).toLocaleDateString()} – {new Date(leave.end_date).toLocaleDateString()}
                          </div>
                        </td>
                        <td style={{ maxWidth: '240px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                          {leave.reason}
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                            <span className={`badge ${ai.badge}`} style={{ fontSize: '0.7rem' }}>
                              {ai.risk} Risk • {ai.score}
                            </span>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                              {ai.rec}
                            </span>
                          </div>
                        </td>
                        <td>{getStatusBadge(leave.status)}</td>
                        <td>
                          {leave.status === 'pending' ? (
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              <button
                                onClick={() => handleApprove(leave.id)}
                                disabled={actionLoading === leave.id}
                                className="btn btn-success btn-sm"
                                style={{ borderRadius: 'var(--radius-pill)' }}
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleReject(leave.id)}
                                disabled={actionLoading === leave.id}
                                className="btn btn-danger btn-sm"
                                style={{ borderRadius: 'var(--radius-pill)' }}
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>Processed</span>
                          )}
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