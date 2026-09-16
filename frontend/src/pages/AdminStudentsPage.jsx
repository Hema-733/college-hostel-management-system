// frontend/src/pages/AdminStudentsPage.jsx
import React, { useState, useEffect } from 'react';
import API from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { exportToCSV } from '../services/exportService';
import { DownloadIcon, SearchIcon, UsersIcon } from '../components/Icons';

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
    <DashboardLayout
      title="Hostel Residents Directory"
      subtitle="Comprehensive roster of enrolled students, room occupancy, and status management"
    >
      {/* Action Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span className="badge badge-ai" style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
            <UsersIcon size={14} />
            Total Residents: {students.length}
          </span>
        </div>

        <button onClick={handleExport} className="btn btn-secondary" style={{ borderRadius: 'var(--radius-pill)' }}>
          <DownloadIcon size={16} />
          Export Directory (CSV)
        </button>
      </div>

      {/* Search Bar Card */}
      <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="header-search-bar" style={{ width: '100%', maxWidth: '460px' }}>
            <SearchIcon size={16} color="var(--text-muted)" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Filter by name, email, room number, or enrollment..."
              className="header-search-input"
            />
          </div>

          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Showing {filteredStudents.length} matching resident(s)
          </span>
        </div>
      </div>

      {/* Table Card */}
      <div className="card" style={{ padding: '1.5rem' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <LoadingSpinner />
          </div>
        ) : filteredStudents.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No student residents match the search criteria.</p>
        ) : (
          <div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Resident Name</th>
                    <th>Enrollment No.</th>
                    <th>Quarter / Room</th>
                    <th>Email Address</th>
                    <th>Contact Phone</th>
                    <th>Status</th>
                    <th>Management</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedStudents.map((s) => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{s.name}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{s.enrollment_no || '—'}</td>
                      <td>
                        <span className="badge badge-ai">Room {s.room_number || '101'}</span>
                      </td>
                      <td>{s.email}</td>
                      <td>{s.phone || '—'}</td>
                      <td>
                        <span className={`badge ${s.is_active ? 'badge-approved' : 'badge-rejected'}`}>
                          {s.is_active ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td>
                        {s.is_active && (
                          <button
                            onClick={() => handleDeactivate(s.id)}
                            className="btn btn-secondary btn-sm"
                            style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                          >
                            Deactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Page {currentPage} of {totalPages}
                </span>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="btn btn-secondary btn-sm"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="btn btn-secondary btn-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}