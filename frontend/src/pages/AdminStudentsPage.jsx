// frontend/src/pages/AdminStudentsPage.jsx
import React, { useState, useEffect } from 'react';
import API from '../services/api';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { exportToCSV } from '../services/exportService';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await API.get('/admin/students');
      if (res.data.success) {
        setStudents(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (studentId) => {
    if (!window.confirm('Are you sure you want to deactivate this student account?')) return;
    try {
      const res = await API.put(`/admin/students/${studentId}/deactivate`);
      if (res.data.success) {
        fetchStudents();
      }
    } catch (err) {
      alert('Error deactivating student');
    }
  };

  const handleExport = () => {
    const data = students.map(s => ({
      ID: s.id,
      Name: s.name,
      Email: s.email,
      EnrollmentNo: s.enrollment_no,
      RoomNumber: s.room_number,
      Phone: s.phone,
      Status: s.is_active ? 'Active' : 'Inactive'
    }));
    exportToCSV(data, `hostel_residents_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const filteredStudents = students.filter(s => {
    const q = search.toLowerCase();
    return (
      s.name?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q) ||
      s.enrollment_no?.toLowerCase().includes(q) ||
      s.room_number?.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage) || 1;
  const paginatedStudents = filteredStudents.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: '800' }}>Hostel Residents Roster</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Directory of assigned student residents, room assignments, and status
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button onClick={handleExport} className="btn btn-secondary">
              📥 Export CSV
            </button>
          </div>
        </div>

        {/* Search & Actions Bar */}
        <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="🔍 Search by name, email, room number, or enrollment..."
              className="form-input"
              style={{ maxWidth: '400px' }}
            />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Showing {filteredStudents.length} resident(s)
            </span>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <LoadingSpinner />
          </div>
        ) : (
          <div className="card" style={{ padding: '1.5rem' }}>
            <div className="table-container">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Resident</th>
                    <th>Enrollment No.</th>
                    <th>Room</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedStudents.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                        No resident students found.
                      </td>
                    </tr>
                  ) : (
                    paginatedStudents.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <div style={{ fontWeight: '600' }}>{s.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.email}</div>
                        </td>
                        <td style={{ fontWeight: '500' }}>{s.enrollment_no || '—'}</td>
                        <td>
                          <span className="badge badge-ai" style={{ fontSize: '0.75rem' }}>
                            Room {s.room_number || 'Unassigned'}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.85rem' }}>{s.phone || '—'}</td>
                        <td>
                          {s.is_active ? (
                            <span className="badge badge-approved">Active</span>
                          ) : (
                            <span className="badge badge-rejected">Deactivated</span>
                          )}
                        </td>
                        <td>
                          {s.is_active && (
                            <button
                              onClick={() => handleDeactivate(s.id)}
                              className="btn btn-danger btn-sm"
                            >
                              Deactivate
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="btn btn-secondary btn-sm"
                >
                  Previous
                </button>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="btn btn-secondary btn-sm"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}