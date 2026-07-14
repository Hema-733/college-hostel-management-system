// frontend/src/pages/AdminNoticesPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function AdminNoticesPage() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      const response = await API.post('/admin/notice', {
        ...formData,
        created_by: user?.id
      });

      if (response.data.success) {
        setMessage('Notice posted successfully!');
        setFormData({ title: '', description: '' });
        setShowForm(false);
        fetchNotices();
      } else {
        setMessage(response.data.message);
      }
    } catch (error) {
      setMessage('Error posting notice');
      console.error(error);
    }
  };

  const handleDelete = async (noticeId) => {
    if (!window.confirm('Are you sure?')) return;

    try {
      const response = await API.delete(`/admin/notice/${noticeId}`);
      if (response.data.success) {
        alert('Notice deleted!');
        fetchNotices();
      }
    } catch (error) {
      alert('Error deleting notice');
      console.error(error);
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
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>Manage Notices</h1>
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

        {/* Create Notice Button */}
        <div style={{ marginBottom: '2rem' }}>
          <button
            onClick={() => setShowForm(!showForm)}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            {showForm ? 'Cancel' : 'Post New Notice'}
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
            <h2 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>Create Notice</h2>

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
                  placeholder="Notice title"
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
                  placeholder="Notice content"
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '4px', minHeight: '120px' }}
                />
              </div>

              <button
                type="submit"
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#8b5cf6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Post Notice
              </button>
            </form>
          </div>
        )}

        {/* Notices List */}
        <div>
          <h2 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>All Notices</h2>

          {notices.length > 0 ? (
            notices.map((notice) => (
              <div key={notice.id} style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontWeight: 'bold', fontSize: '18px', marginBottom: '0.5rem' }}>
                      {notice.title}
                    </h3>
                    <p style={{ color: '#6b7280', marginBottom: '0.5rem', lineHeight: '1.6' }}>
                      {notice.description}
                    </p>
                    <p style={{ fontSize: '12px', color: '#9ca3af' }}>
                      Posted on: {new Date(notice.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(notice.id)}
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
                    Delete
                  </button>
                </div>
              </div>
            ))
          ) : (
           <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '8px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '1rem' }}>📢</div>
              <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem', color: '#1f2937' }}>No Notices Yet</h3>
              <p style={{ color: '#6b7280' }}>No notices have been posted.</p>
              <p style={{ color: '#9ca3af', fontSize: '14px', marginTop: '0.5rem' }}>
                Click "Post New Notice" to create one!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}