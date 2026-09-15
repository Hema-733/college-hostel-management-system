// frontend/src/components/StatCard.jsx
import React from 'react';

export default function StatCard({ title, value, color = '#4f46e5', icon, subtitle }) {
  return (
    <div
      className="card"
      style={{
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        borderLeft: `4px solid ${color}`
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)' }}>
          {title}
        </span>
        {icon && (
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: `${color}15`,
              color: color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1rem'
            }}
          >
            {icon}
          </div>
        )}
      </div>

      <div style={{ fontSize: '1.85rem', fontWeight: '700', color: 'var(--text-main)', lineHeight: 1.2 }}>
        {value !== undefined ? value : '—'}
      </div>

      {subtitle && (
        <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginTop: '0.35rem' }}>
          {subtitle}
        </span>
      )}
    </div>
  );
}
