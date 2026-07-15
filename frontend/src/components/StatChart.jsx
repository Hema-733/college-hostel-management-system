// frontend/src/components/StatChart.jsx

export default function StatChart({ title, data, color }) {
  // Find max value for scaling
  const maxValue = Math.max(...data.map(item => item.value));

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '1.5rem',
      borderRadius: '8px',
      marginBottom: '1.5rem'
    }}>
      <h3 style={{ fontWeight: 'bold', marginBottom: '1rem', color: '#1f2937' }}>
        {title}
      </h3>

      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1rem', height: '200px' }}>
        {data.map((item, index) => (
          <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Bar */}
            <div
              style={{
                width: '100%',
                height: `${(item.value / maxValue) * 150}px`,
                backgroundColor: color,
                borderRadius: '4px 4px 0 0',
                marginBottom: '0.5rem',
                transition: 'all 0.3s ease'
              }}
            />
            {/* Label */}
            <p style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center', margin: 0 }}>
              {item.label}
            </p>
            {/* Value */}
            <p style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937', margin: '0.25rem 0 0 0' }}>
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}