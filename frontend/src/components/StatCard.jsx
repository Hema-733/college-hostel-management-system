// frontend/src/components/StatCard.jsx
import React from 'react';
import { SparklineMini } from './Icons';

export default function StatCard({ title, value, color = '#5648e5', icon, subtitle, trend }) {
  return (
    <div className="card-ref-stat">
      <div className="card-ref-stat-header">
        <span className="card-ref-stat-title">{title}</span>
        {icon && (
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              backgroundColor: `${color}14`,
              color: color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {icon}
          </div>
        )}
      </div>

      <div className="card-ref-stat-value">
        {value !== undefined ? value : '—'}
      </div>

      <div className="card-ref-stat-footer">
        {subtitle ? (
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            {subtitle}
          </span>
        ) : (
          <span style={{ fontSize: '0.78rem', color: color, fontWeight: 600 }}>
            {trend || 'Active Status'}
          </span>
        )}

        <SparklineMini color={color} />
      </div>
    </div>
  );
}
