// frontend/src/pages/StudentComplaintPage.jsx
import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { analyzeComplaint } from '../services/aiService';
import DashboardLayout from '../components/DashboardLayout';
import AIInsightCard from '../components/AIInsightCard';
import { ComplaintIcon, CpuIcon, CheckCircleIcon } from '../components/Icons';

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
      setMessage('Please enter an issue title for automated diagnosis');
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
        setMessage('Diagnostic model unavailable. You may still file your ticket.');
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
        setMessage('Maintenance ticket submitted successfully. Assigned for staff triage.');
        setMessageType('success');
        setFormData({ title: '', description: '' });
        setAiPreview(null);
        fetchComplaints();
      } else {
        setMessage(response.data.message || 'Error submitting complaint');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Network error filing ticket');
      setMessageType('error');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'resolved':
        return <span className="badge badge-resolved">Resolved</span>;
      case 'in_progress':
      case 'investigating':
        return <span className="badge badge-info">In Progress</span>;
      default:
        return <span className="badge badge-pending">Open</span>;
    }
  };

  return (
    <DashboardLayout
      title="Maintenance & Facility Tickets"
      subtitle="Report room and infrastructure issues with automated triage"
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
        {/* Ticket Submission Form */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ComplaintIcon size={18} />
            </div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '700' }}>
              File Maintenance Ticket
            </h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Subject / Issue Summary</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Washroom tap leaking, Wi-Fi router disconnection, Ceiling light failure"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Detailed Description</label>
              <textarea
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                placeholder="Detail the location inside the room, severity, and any hazards..."
                className="form-textarea"
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button
                type="button"
                onClick={handleAIAnalyze}
                disabled={analyzing || !formData.title}
                className="btn btn-secondary"
                style={{ flex: 1, borderRadius: 'var(--radius-pill)' }}
              >
                <CpuIcon size={16} />
                {analyzing ? 'Diagnosing...' : 'Auto-Diagnose'}
              </button>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{ flex: 1, borderRadius: 'var(--radius-pill)' }}
              >
                <CheckCircleIcon size={16} />
                {loading ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </div>
          </form>
        </div>

        {/* Live AI Diagnostic Card */}
        <div>
          {aiPreview ? (
            <AIInsightCard
              title="Automated Ticket Diagnostic"
              category={aiPreview.category}
              priority={aiPreview.priority}
              solution={aiPreview.solution}
              confidence={aiPreview.confidence_score}
              estimatedTime={aiPreview.estimated_resolution_time}
              description={`Automated diagnosis indicates issue relates to ${aiPreview.category} systems with ${aiPreview.priority} urgency.`}
            />
          ) : (
            <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '260px', textAlign: 'center', background: 'var(--surface-secondary)' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', marginBottom: '0.75rem', border: '1px solid var(--border)' }}>
                <CpuIcon size={20} />
              </div>
              <h3 style={{ fontSize: '0.98rem', fontWeight: '700', marginBottom: '0.35rem' }}>Automated Issue Triage</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', maxWidth: '280px' }}>
                Enter the title and description to preview instant classification, recommended technician actions, and expected resolution times.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Complaints History Table */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '1.25rem' }}>
          Registered Tickets & Service History
        </h3>

        {complaints.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No maintenance complaints filed yet.</p>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Subject</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Lodged Date</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>#{c.id}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{c.title}</td>
                    <td style={{ maxWidth: '320px', color: 'var(--text-muted)' }}>{c.description}</td>
                    <td>{getStatusBadge(c.status)}</td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {new Date(c.created_at || Date.now()).toLocaleDateString()}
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
