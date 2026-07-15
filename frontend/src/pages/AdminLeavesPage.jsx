// frontend/src/pages/AdminLeavesPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { exportToCSV } from '../services/exportService';
import { sendNotification } from '../services/notificationService';  // ADD THIS

export default function AdminLeavesPage() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('open');
  const [dateFilter, setDateFilter] = useState('all');  // ADD THIS
  const [filter, setFilter] = useState('pending');


  const navigate = useNavigate();

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const response = await API.get('/admin/leaves');
      if (response.data.success) {
        setLeaves(response.data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (leaveId) => {
    try {
      const response = await API.put(`/admin/leave/${leaveId}/approve`);
      if (response.data.success) {
        const leave = response.data.data;
        sendNotification('leaveApproved', {
          startDate: new Date(leave.start_date).toLocaleDateString(),
          endDate: new Date(leave.end_date).toLocaleDateString()
        });
        fetchLeaves();
        alert('Leave approved!');
      }
    } catch (error) {
      alert('Error approving leave');
      console.error(error);
    }
  };

  /*const handleApprove = async (leaveId) => {
    try {
      const response = await API.put(`/admin/leave/${leaveId}/approve`);
      if (response.data.success) {
        fetchLeaves();
        alert('Leave approved!');
      }
    } catch (error) {
      alert('Error approving leave');
      console.error(error);
    }
  };*/

  const handleReject = async (leaveId) => {
    try {
      const response = await API.put(`/admin/leave/${leaveId}/reject`);
      if (response.data.success) {
        fetchLeaves();
        alert('Leave rejected!');
      }
    } catch (error) {
      alert('Error rejecting leave');
      console.error(error);
    }
  };

  const filterByDate = (leaves) => {
    const today = new Date();
    return leaves.filter(leave => {
      const startDate = new Date(leave.start_date);
      
      switch(dateFilter) {
        case 'today':
          return startDate.toDateString() === today.toDateString();
        case 'week':
          const weekAgo = new Date(today.setDate(today.getDate() - 7));
          return startDate >= weekAgo && startDate <= new Date();
        case 'month':
          return startDate.getMonth() === new Date().getMonth();
        default:
          return true;
      }
    });
  };

  

  const filteredLeaves = leaves.filter(leave => {
    if (filter === 'all') return true;
    return leave.status === filter;
  });

 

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
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>Leave Requests</h1>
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
          <button
            onClick={() => setFilter('all')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: filter === 'all' ? '#3b82f6' : '#e5e7eb',
              color: filter === 'all' ? 'white' : '#1f2937',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pending')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: filter === 'pending' ? '#f59e0b' : '#e5e7eb',
              color: filter === 'pending' ? 'white' : '#1f2937',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('approved')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: filter === 'approved' ? '#10b981' : '#e5e7eb',
              color: filter === 'approved' ? 'white' : '#1f2937',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Approved
          </button>
          <button
            onClick={() => setFilter('rejected')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: filter === 'rejected' ? '#ef4444' : '#e5e7eb',
              color: filter === 'rejected' ? 'white' : '#1f2937',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Rejected
          </button>
          <button
            onClick={() => {
              const exportData = filteredLeaves.map(l => ({
                'ID': l.id,
                'Student ID': l.student_id,
                'From': new Date(l.start_date).toLocaleDateString(),
                'To': new Date(l.end_date).toLocaleDateString(),
                'Reason': l.reason || 'N/A',
                'Status': l.status
              }));
              exportToCSV(exportData, 'leaves-export.csv');
            }}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            📥 Export CSV
          </button>
        </div>

        {/* Leaves Table */}
        <div style={{ backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #d1d5db' }}>
                  <th style={{ padding: '1rem', textAlign: 'left' }}>Student ID</th>
                  <th style={{ padding: '1rem', textAlign: 'left' }}>From</th>
                  <th style={{ padding: '1rem', textAlign: 'left' }}>To</th>
                  <th style={{ padding: '1rem', textAlign: 'left' }}>Reason</th>
                  <th style={{ padding: '1rem', textAlign: 'left' }}>Status</th>
                  <th style={{ padding: '1rem', textAlign: 'left' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeaves.map((leave) => (
                  <tr key={leave.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <td style={{ padding: '1rem' }}>{leave.student_id}</td>
                    <td style={{ padding: '1rem' }}>{new Date(leave.start_date).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem' }}>{new Date(leave.end_date).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem' }}>{leave.reason}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600',
                        backgroundColor: leave.status === 'pending' ? '#fef3c7' : leave.status === 'approved' ? '#dcfce7' : '#fee2e2',
                        color: leave.status === 'pending' ? '#92400e' : leave.status === 'approved' ? '#166534' : '#991b1b'
                      }}>
                        {leave.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {leave.status === 'pending' && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleApprove(leave.id)}
                            style={{
                              padding: '0.25rem 0.75rem',
                              backgroundColor: '#10b981',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(leave.id)}
                            style={{
                              padding: '0.25rem 0.75rem',
                              backgroundColor: '#ef4444',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredLeaves.length === 0 && (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
              No leaves found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}