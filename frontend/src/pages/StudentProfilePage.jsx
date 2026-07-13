// frontend/src/pages/StudentProfilePage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function StudentProfilePage() {
  const [student, setStudent] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: ''
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const studentId = user?.id;

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await API.get(`/admin/students/${studentId}`);
      if (response.data.success) {
        setStudent(response.data.data);
        setFormData({
          name: response.data.data.name,
          phone: response.data.data.phone || ''
        });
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
      const response = await API.put(`/admin/students/${studentId}`, formData);
      if (response.data.success) {
        setMessage('Profile updated successfully!');
        setStudent(response.data.data);
        setEditMode(false);
      } else {
        setMessage(response.data.message);
      }
    } catch (error) {
      setMessage('Error updating profile');
      console.error(error);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>;
  }

  if (!student) {
    return <div style={{ textAlign: 'center', padding: '2rem' }}>Student not found</div>;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', padding: '2rem' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>My Profile</h1>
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
            Back
          </button>
        </div>

        {/* Profile Card */}
        <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px' }}>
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

          {editMode ? (
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Name:</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Phone:</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '4px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  type="submit"
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditMode(false);
                    setFormData({ name: student.name, phone: student.phone || '' });
                  }}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#6b7280',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div>
              <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '0.25rem' }}>Name</p>
                <p style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>{student.name}</p>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '0.25rem' }}>Email</p>
                <p style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>{student.email}</p>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '0.25rem' }}>Enrollment Number</p>
                <p style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>{student.enrollment_no || 'N/A'}</p>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '0.25rem' }}>Phone</p>
                <p style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>{student.phone || 'Not provided'}</p>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '0.25rem' }}>Room Assignment</p>
                <p style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937' }}>{student.room_number || 'Not assigned'}</p>
              </div>

              <button
                onClick={() => setEditMode(true)}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Edit Profile
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}