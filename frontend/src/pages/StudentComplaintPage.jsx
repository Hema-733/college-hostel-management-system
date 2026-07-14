// frontend/src/pages/StudentComplaintPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function StudentComplaintPage() {
  const [complaints, setComplaints] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const studentId = user?.id;

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await API.get(`/student/complaints/${studentId}`);
      if (response.data.success) {
        setComplaints(response.data.data);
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
        setMessage('Complaint filed successfully!');
        setFormData({ title: '', description: '' });
        fetchComplaints();
      } else {
        setMessage(response.data.message);
      }
    } catch (error) {
      setMessage('Error filing complaint');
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
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>Complaints</h1>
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

        {/* File Complaint Form */}
        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>File a Complaint</h2>

          {message && (
            <div style={{
              backgroundColor: message.includes('Error') ? '#fee2e2' : '#dcfce7',
              color: message.includes('Error') ? '#991b1b' : '#166534',
              padding: '1rem',
              borderRadius: '4px',
              marginBottom: '1rem'
            }}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Title:</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Brief title of complaint"
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
                required
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Description:</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your complaint in detail"
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '4px', minHeight: '120px' }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: loading ? '#9ca3af' : '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: '600'
              }}
            >
              {loading ? 'Filing...' : 'File Complaint'}
            </button>
          </form>
        </div>

        {/* Complaints List */}
        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px' }}>
          <h2 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>Your Complaints</h2>

          {complaints.length > 0 ? (
  <div>
    {complaints.map((complaint) => (
      <div
        key={complaint.id}
        style={{
          padding: '1rem',
          borderBottom: '1px solid #e5e7eb',
          marginBottom: '1rem'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'start'
          }}
        >
          <div>
            <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
              {complaint.title}
            </h3>
            <p style={{ color: '#6b7280', marginBottom: '0.5rem' }}>
              {complaint.description}
            </p>
            <p style={{ fontSize: '12px', color: '#9ca3af' }}>
              {new Date(complaint.created_at).toLocaleDateString()}
            </p>
          </div>

          <span
            style={{
              padding: '0.25rem 0.75rem',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: '600',
              backgroundColor:
                complaint.status === 'open'
                  ? '#fef3c7'
                  : complaint.status === 'in_progress'
                  ? '#dbeafe'
                  : '#dcfce7',
              color:
                complaint.status === 'open'
                  ? '#92400e'
                  : complaint.status === 'in_progress'
                  ? '#0c4a6e'
                  : '#166534'
            }}
          >
            {complaint.status}
          </span>
        </div>
      </div>
    ))}
  </div>
) : (
  <div
    style={{
      backgroundColor: '#f3f4f6',
      padding: '2rem',
      borderRadius: '8px',
      textAlign: 'center'
    }}
  >
    <div style={{ fontSize: '48px', marginBottom: '1rem' }}>📝</div>
    <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
      No Complaints Yet
    </h3>
    <p style={{ color: '#6b7280' }}>
      You haven't filed any complaints yet.
    </p>
    <p
      style={{
        color: '#9ca3af',
        fontSize: '14px',
        marginTop: '0.5rem'
      }}
    >
      If you have any issues, file a complaint above!
    </p>
  </div>
)}
        </div>
      </div>
    </div>
  );
}
