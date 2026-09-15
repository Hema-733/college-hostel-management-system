// frontend/src/pages/StudentLeavePage.jsx
import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { predictLeaveApproval } from '../services/aiService';
import Navbar from '../components/Navbar';
import AIInsightCard from '../components/AIInsightCard';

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
      setMessage('Please fill in start date, end date, and reason before running AI prediction');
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
        setMessage('AI prediction unavailable right now');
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
        setMessage('Leave application submitted successfully! Pending warden approval.');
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
        return <span className="badge badge-approved">✓ Approved</span>;
      case 'rejected':
        return <span className="badge badge-rejected">✕ Rejected</span>;
      default:
        return <span className="badge badge-pending">⏳ Pending Review</span>;
    }
  };

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800' }}>Hostel Outpass & Leave Application</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Apply for hostel leave with real-time AI approval probability and risk assessment
          </p>
        </div>

        {message && (
          <div
            style={{
              padding: '0.85rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.5rem',
              backgroundColor: messageType === 'error' ? 'var(--danger-bg)' : 'var(--success-bg)',
              color: messageType === 'error' ? 'var(--danger)' : 'var(--success)',
              border: `1px solid ${messageType === 'error' ? '#fecaca' : '#a7f3d0'}`,
              fontWeight: '500',
              fontSize: '0.9rem'
            }}
          >
            {message}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem', marginBottom: '2.5rem' }}>
          {/* Apply Form */}
          <div className="card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem' }}>
              Submit Outpass Request
            </h2>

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
                  <label className="form-label">Return Date</label>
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
                <label className="form-label">Reason for Absence</label>
                <textarea
                  name="reason"
                  rows={3}
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="e.g. Family wedding in home city, Hackathon at MIT campus, Medical appointment..."
                  className="form-textarea"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  onClick={handlePredict}
                  disabled={predicting || !formData.reason}
                  className="btn btn-ai"
                  style={{ flex: 1 }}
                >
                  {predicting ? '✦ Predicting...' : '✦ Predict Approval'}
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  {loading ? 'Submitting...' : 'Apply for Leave'}
                </button>
              </div>
            </form>
          </div>

          {/* AI Leave Predictor Widget */}
          <div>
            {predictionResult ? (
              <AIInsightCard
                title="AI Approval Likelihood Prediction"
                category={predictionResult.category}
                priority={predictionResult.risk_level}
                confidence={predictionResult.approval_probability}
                recommendation={predictionResult.recommendation}
                riskFactors={predictionResult.risk_factors}
                description={`Calculated duration: ${predictionResult.calculated_days} day(s). Historical approval probability model predicts ${predictionResult.approval_probability}% acceptance likelihood.`}
              />
            ) : (
              <div className="card" style={{ padding: '2rem', textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🔮</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                  AI Approval Forecaster
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', maxWidth: '300px' }}>
                  Our AI evaluates absence duration, reason credibility, and hostel scheduling rules to estimate approval likelihood before you submit.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Leave History Table */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem' }}>
            Leave History & Outpasses ({leaves.length})
          </h2>

          {leaves.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
              No leave applications recorded yet.
            </div>
          ) : (
            <div className="table-container">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Leave ID</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Requested On</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((l) => (
                    <tr key={l.id}>
                      <td style={{ fontWeight: '600', color: 'var(--primary)' }}>#{l.id}</td>
                      <td>{new Date(l.start_date).toLocaleDateString()}</td>
                      <td>{new Date(l.end_date).toLocaleDateString()}</td>
                      <td style={{ maxWidth: '300px', color: 'var(--text-muted)' }}>{l.reason}</td>
                      <td>{getStatusBadge(l.status)}</td>
                      <td>{new Date(l.created_at || Date.now()).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}