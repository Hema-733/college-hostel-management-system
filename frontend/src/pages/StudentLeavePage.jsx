// frontend/src/pages/StudentLeavePage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { sendNotification } from '../services/notificationService';

export default function StudentLeavePage() {
  const [leaves, setLeaves] = useState([]);
  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const studentId = user?.id;

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const response = await API.get(`/student/leaves/${studentId}`);
      if (response.data.success) {
        setLeaves(response.data.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  const [error, setError] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      // Validate dates
      if (new Date(formData.end_date) <= new Date(formData.start_date)) {
        setError('End date must be after start date');
        setLoading(false);
        return;
      }

      const response = await API.post('/student/leave', {
        student_id: studentId,
        ...formData
      });

     if (response.data.success) {
  setMessage('Leave applied successfully!');

  sendNotification('leaveApplied', {
    startDate: formData.start_date,
    endDate: formData.end_date
  });

  setFormData({
    start_date: '',
    end_date: '',
    reason: ''
  });

  fetchLeaves();
}else {
        setError(response.data.message || 'Failed to apply for leave');
      }
    } catch (error) {
      if (error.response?.status === 401) {
        setError('Session expired. Please login again.');
      } else {
        setError('Error applying leave. Please try again.');
      }
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', padding: '2rem' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>Leave Requests</h1>
          <button
            onClick={() => navigate('/student/dashboard')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Back to Dashboard
          </button>
        </div>

        {/* Apply Form */}
        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>Apply for Leave</h2>

          {error && (
  <div
    style={{
      backgroundColor: '#fee2e2',
      color: '#991b1b',
      padding: '1rem',
      borderRadius: '4px',
      marginBottom: '1rem',
      borderLeft: '4px solid #ef4444'
    }}
  >
    <strong>Error:</strong> {error}
  </div>
)}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Start Date</label>
              <input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
                required
                style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>End Date</label>
              <input
                type="date"
                name="end_date"
                value={formData.end_date}
                onChange={handleChange}
                required
                style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Reason</label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                required
                rows="4"
                style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: loading ? '#9ca3af' : '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Submitting...' : 'Apply for Leave'}
            </button>
          </form>
        </div>

        {/* Leaves List */}
        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px' }}>
          <h2 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>Your Leave Requests</h2>
          {leaves.length === 0 ? (
  <div
    style={{
      backgroundColor: '#f3f4f6',
      padding: '2rem',
      borderRadius: '8px',
      textAlign: 'center'
    }}
  >
    <div style={{ fontSize: '48px', marginBottom: '1rem' }}>✈️</div>
    <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
      No Leaves Yet
    </h3>
    <p style={{ color: '#6b7280' }}>
      You haven't applied for any leaves yet.
    </p>
    <p
      style={{
        color: '#9ca3af',
        fontSize: '14px',
        marginTop: '0.5rem'
      }}
    >
      Apply for a leave using the form above!
    </p>
  </div>
) : (
  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
    <thead>
      <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
        <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>
          Start Date
        </th>
        <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>
          End Date
        </th>
        <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>
          Reason
        </th>
        <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>
          Status
        </th>
      </tr>
    </thead>

    <tbody>
      {leaves.map((leave) => (
        <tr key={leave.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
          <td style={{ padding: '0.75rem' }}>{leave.start_date}</td>
          <td style={{ padding: '0.75rem' }}>{leave.end_date}</td>
          <td style={{ padding: '0.75rem' }}>{leave.reason}</td>
          <td style={{ padding: '0.75rem' }}>
            <span
              style={{
                padding: '0.25rem 0.75rem',
                borderRadius: '4px',
                backgroundColor:
                  leave.status === 'approved'
                    ? '#dcfce7'
                    : leave.status === 'rejected'
                    ? '#fee2e2'
                    : '#fef3c7',
                color:
                  leave.status === 'approved'
                    ? '#166534'
                    : leave.status === 'rejected'
                    ? '#991b1b'
                    : '#92400e'
              }}
            >
              {leave.status}
            </span>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
)}
        </div>
      </div>
    </div>
  );
}