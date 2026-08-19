// frontend/src/components/StatCard.jsx
import { memo } from 'react';

const StatCard = memo(({ title, value, color }) => {
  return (
    <div style={{
      backgroundColor: 'white',
      padding: '1.5rem',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      borderLeft: `4px solid ${color}`
    }}>
      <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '0.5rem' }}>{title}</p>
      <p style={{ fontSize: '32px', fontWeight: 'bold', color }}>
        {value}
      </p>
    </div>
  );
});

StatCard.displayName = 'StatCard';
export default StatCard;