// frontend/src/pages/AdminComplaintsPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('open');
  const navigate = useNavigate();

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await API.get('/admin/complaints');
      if (response.data.success) {
        setComplaints(response.data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (complaintId, newStatus) => {
    try {
      const response = await API.put(`/admin/complaint/${complaintId}/status`, { status: newStatus });
      if (response.data.success) {
        fetchComplaints();
        alert('Status updated!');
      }
    } catch (error) {
      alert('Error updating status');
      console.error(error);
    }
  };

  const filteredComplaints = complaints.filter(c => c.status === selectedStatus);

  

// ... then in the component:

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', padding: '2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '28px', marginBottom: '2rem', fontWeight: 'bold' }}>Leave Requests</h1>
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', padding: '2rem' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>Complaints</h1>
          <button
            onClick={() => navigate('/admin/dashboard')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Back
          </button>
        </div>

        {/* Filter */}
        <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
          {['open', 'in_progress', 'resolved'].map(status => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: selectedStatus === status ? '#3b82f6' : '#e5e7eb',
                color: selectedStatus === status ? 'white' : '#1f2937',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Complaints List */}
        <div>
          {filteredComplaints.map((complaint) => (
            <div key={complaint.id} style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>{complaint.title}</h3>
                  <p style={{ color: '#6b7280', marginBottom: '0.5rem' }}>{complaint.description}</p>
                  <p style={{ fontSize: '12px', color: '#9ca3af' }}>Student ID: {complaint.student_id}</p>
                </div>
                <select
                  value={complaint.status}
                  onChange={(e) => handleStatusUpdate(complaint.id, e.target.value)}
                  style={{
                    padding: '0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>
          ))}

          {filteredComplaints.length === 0 && (
            <div style={{ backgroundColor: 'white', padding: '2rem', textAlign: 'center', color: '#6b7280', borderRadius: '8px' }}>
              No complaints with status: {selectedStatus}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}