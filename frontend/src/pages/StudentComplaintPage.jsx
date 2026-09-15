// frontend/src/pages/StudentComplaintPage.jsx
import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { analyzeComplaint } from '../services/aiService';
import Navbar from '../components/Navbar';
import AIInsightCard from '../components/AIInsightCard';

export default function StudentComplaintPage() {
  const [complaints, setComplaints] = useState([]);
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiPreview, setAiPreview] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const studentId = user?.id;

  useEffect(() => {
    if (studentId) {
      fetchComplaints();
    }
  }, [studentId]);

  const fetchComplaints = async () => {
    try {
      const response = await API.get(`/student/complaints/${studentId}`);
      if (response.data.success) {
        setComplaints(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch complaints:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAIAnalyze = async () => {
    if (!formData.title) {
      setMessage('Please enter at least a title for AI analysis');
      setMessageType('error');
      return;
    }

    setAnalyzing(true);
    setMessage('');
    try {
      const res = await analyzeComplaint(formData.title, formData.description);
      if (res.success && res.data) {
        setAiPreview(res.data);
      } else {
        setMessage('AI analysis failed. You can still submit your complaint.');
        setMessageType('error');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await API.post('/student/complaint', {
        student_id: studentId,
        ...formData
      });

      if (response.data.success) {
        setMessage('Complaint filed successfully! AI ticket assigned for review.');
        setMessageType('success');
        setFormData({ title: '', description: '' });
        setAiPreview(null);
        fetchComplaints();
      } else {
        setMessage(response.data.message || 'Error submitting complaint');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Network error filing complaint');
      setMessageType('error');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'resolved':
        return <span className="badge badge-resolved">✓ Resolved</span>;
      case 'in_progress':
      case 'investigating':
        return <span className="badge badge-medium">⏳ In Progress</span>;
      default:
        return <span className="badge badge-open">● Open</span>;
    }
  };

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        {/* Page Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: '800' }}>Hostel Complaints & Maintenance</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Report facility issues with automated AI categorization and triage
            </p>
          </div>
        </div>

        {/* Message Banner */}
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
          {/* Complaint Form */}
          <div className="card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem' }}>
              File a New Complaint
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Issue Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Washroom pipe leaking, Fan regulator broken"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Detailed Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe location (e.g. Room 101), severity, and when the issue started..."
                  className="form-textarea"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  onClick={handleAIAnalyze}
                  disabled={analyzing || !formData.title}
                  className="btn btn-ai"
                  style={{ flex: 1 }}
                >
                  {analyzing ? '✦ Analyzing...' : '✦ Analyze with AI'}
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  {loading ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </div>
            </form>
          </div>

          {/* AI Preview Section */}
          <div>
            {aiPreview ? (
              <AIInsightCard
                title="AI Pre-Triage Prediction"
                category={aiPreview.category}
                priority={aiPreview.priority}
                solution={aiPreview.solution}
                confidence={aiPreview.confidence_score}
                estimatedTime={aiPreview.estimated_resolution_time}
                description="Our AI has pre-categorized your issue to route it directly to the designated maintenance technician."
              />
            ) : (
              <div className="card" style={{ padding: '2rem', textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🤖</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                  Smart AI Facility Triage
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', maxWidth: '300px' }}>
                  Type your complaint and click <strong>✦ Analyze with AI</strong> to predict ticket priority, technician assignment, and expected turnaround!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Complaints History Table */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem' }}>
            My Filed Complaints ({complaints.length})
          </h2>

          {complaints.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
              No complaints filed yet. Everything running smoothly!
            </div>
          ) : (
            <div className="table-container">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Ticket ID</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((c) => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: '600', color: 'var(--primary)' }}>#{c.id}</td>
                      <td style={{ fontWeight: '600' }}>{c.title}</td>
                      <td style={{ maxWidth: '320px', color: 'var(--text-muted)' }}>{c.description}</td>
                      <td>{getStatusBadge(c.status)}</td>
                      <td>{new Date(c.created_at || Date.now()).toLocaleDateString()}</td>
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
