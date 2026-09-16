// frontend/src/pages/StudentLeavePage.jsx
import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { predictLeaveApproval } from '../services/aiService';
import DashboardLayout from '../components/DashboardLayout';
import { LeaveIcon, CpuIcon, CheckCircleIcon } from '../components/Icons';

export default function StudentLeavePage() {
  const [leaves, setLeaves] = useState([]);
  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [predicting, setPredicting] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const studentId = user?.id;

  useEffect(() => {
    if (studentId) {
      fetchLeaves();
    }
  }, [studentId]);

  const fetchLeaves = async () => {
    try {
      const res = await API.get(`/student/leaves/${studentId}`);
      if (res.data.success) {
        setLeaves(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching leaves:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePredict = async () => {
    if (!formData.start_date || !formData.end_date || !formData.reason) {
      setMessage('Please enter departure date, return date, and reason to calculate risk score.');
      setMessageType('error');
      return;
    }

    setPredicting(true);
    setMessage('');
    try {
      const res = await predictLeaveApproval(studentId, formData.reason, {
        start_date: formData.start_date,
        end_date: formData.end_date
      });

      if (res.success && res.data) {
        setPredictionResult(res.data);
      } else {
        setMessage('AI risk calculation unavailable at the moment.');
        setMessageType('error');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPredicting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await API.post('/student/leave', {
        student_id: studentId,
        ...formData
      });

      if (res.data.success) {
        setMessage('Leave request submitted successfully. Awaiting warden authorization.');
        setMessageType('success');
        setFormData({ start_date: '', end_date: '', reason: '' });
        setPredictionResult(null);
        fetchLeaves();
      } else {
        setMessage(res.data.message || 'Error submitting leave request');
        setMessageType('error');
      }
    } catch (err) {
      setMessage('Failed to submit leave request');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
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
      title="Outpass & Leave Management"
      subtitle="Submit absence requests with automated risk forecasting"
    >
      {message && (
        <div
          style={{
            padding: '0.85rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.5rem',
            backgroundColor: messageType === 'error' ? 'var(--danger-bg)' : 'var(--success-bg)',
            color: messageType === 'error' ? 'var(--danger)' : 'var(--success)',
            border: `1px solid ${messageType === 'error' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`,
            fontWeight: '500',
            fontSize: '0.9rem'
          }}
        >
          {message}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.75rem', marginBottom: '2.5rem' }}>
        {/* Form Card */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <LeaveIcon size={18} />
            </div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '700' }}>
              New Outpass Request
            </h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Departure Date</label>
                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleChange}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Expected Return Date</label>
                <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleChange}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Formal Reason for Absence</label>
              <textarea
                name="reason"
                rows={3}
                value={formData.reason}
                onChange={handleChange}
                placeholder="State destination, purpose of leave, and emergency contact note..."
                className="form-textarea"
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button
                type="button"
                onClick={handlePredict}
                disabled={predicting || !formData.reason}
                className="btn btn-secondary"
                style={{ flex: 1, borderRadius: 'var(--radius-pill)' }}
              >
                <CpuIcon size={16} />
                {predicting ? 'Calculating Risk...' : 'Predict Approval Rate'}
              </button>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{ flex: 1, borderRadius: 'var(--radius-pill)' }}
              >
                <CheckCircleIcon size={16} />
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>

        {/* Live AI Forecaster Display */}
        <div>
          {predictionResult ? (
            <div className="card card-ai" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: '700' }}>Approval Risk Assessment</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '600' }}>
                    Automated Warden Policy Model
                  </span>
                </div>
                <span className={`badge ${predictionResult.risk_level === 'High' ? 'badge-danger' : predictionResult.risk_level === 'Moderate' ? 'badge-warning' : 'badge-approved'}`}>
                  {predictionResult.risk_level || 'Low'} Risk
                </span>
              </div>

              {/* Progress Circle & Metric */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1rem', background: 'var(--surface-secondary)', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                <div style={{ fontSize: '2.25rem', fontWeight: '800', color: 'var(--primary)' }}>
                  {predictionResult.approval_probability}%
                </div>
                <div>
                  <div style={{ fontWeight: '700', fontSize: '0.88rem' }}>Approval Probability</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Calculated duration: {predictionResult.calculated_days || 1} day(s)
                  </div>
                </div>
              </div>

              {predictionResult.risk_factors && predictionResult.risk_factors.length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--danger)', marginBottom: '0.35rem' }}>
                    Policy Flags:
                  </div>
                  <ul style={{ paddingLeft: '1.25rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {predictionResult.risk_factors.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {predictionResult.recommendation && (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-main)', background: 'var(--primary-light)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                  <strong>Recommendation:</strong> {predictionResult.recommendation}
                </div>
              )}
            </div>
          ) : (
            <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '260px', textAlign: 'center', background: 'var(--surface-secondary)' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', marginBottom: '0.75rem', border: '1px solid var(--border)' }}>
                <CpuIcon size={20} />
              </div>
              <h3 style={{ fontSize: '0.98rem', fontWeight: '700', marginBottom: '0.35rem' }}>AI Approval Forecaster</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', maxWidth: '280px' }}>
                Fill out the dates and leave reason to estimate approval likelihood and check policy compliance before submission.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* History Table */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '1.25rem' }}>
          Leave Application History
        </h3>

        {leaves.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No past leave requests recorded.</p>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Departure</th>
                  <th>Return</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Submitted At</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((l) => (
                  <tr key={l.id}>
                    <td style={{ fontWeight: 600 }}>#{l.id}</td>
                    <td>{new Date(l.start_date).toLocaleDateString()}</td>
                    <td>{new Date(l.end_date).toLocaleDateString()}</td>
                    <td style={{ maxWidth: '300px' }}>{l.reason}</td>
                    <td>{getStatusBadge(l.status)}</td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {new Date(l.created_at || Date.now()).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}