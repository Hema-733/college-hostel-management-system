// frontend/src/components/Footer.jsx

export default function Footer() {
  return (
    <footer style={{
      backgroundColor: '#1f2937',
      color: '#d1d5db',
      padding: '2rem',
      textAlign: 'center',
      marginTop: '3rem'
    }}>
      <p style={{ margin: 0, marginBottom: '0.5rem' }}>
        © 2024 College Hostel Management System
      </p>
      <p style={{ margin: 0, fontSize: '14px' }}>
        Built with React, Node.js & PostgreSQL
      </p>
      <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '2rem', fontSize: '14px' }}>
        <a href="#" style={{ color: '#60a5fa', textDecoration: 'none' }}>GitHub</a>
        <a href="#" style={{ color: '#60a5fa', textDecoration: 'none' }}>Report Bug</a>
        <a href="#" style={{ color: '#60a5fa', textDecoration: 'none' }}>Contact</a>
      </div>
    </footer>
  );
}