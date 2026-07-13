// frontend/src/pages/StudentNoticesPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function StudentNoticesPage() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const response = await API.get('/notices');
      if (response.data.success) {
        setNotices(response.data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', padding: '2rem' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>Hostel Notices</h1>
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

        {/* Notices List */}
        <div>
          {notices.length > 0 ? (
            notices.map((notice) => (
              <div key={notice.id} style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <h3 style={{ fontWeight: 'bold', fontSize: '18px', marginBottom: '0.5rem', color: '#1f2937' }}>
                  {notice.title}
                </h3>
                <p style={{ color: '#6b7280', marginBottom: '1rem', lineHeight: '1.6' }}>
                  {notice.description}
                </p>
                <p style={{ fontSize: '12px', color: '#9ca3af' }}>
                  Posted on: {new Date(notice.created_at).toLocaleDateString()}
                </p>
              </div>
            ))
          ) : (
            <div style={{ backgroundColor: 'white', padding: '2rem', textAlign: 'center', color: '#6b7280', borderRadius: '8px' }}>
              No notices available
            </div>
          )}
        </div>
      </div>
    </div>
  );
}