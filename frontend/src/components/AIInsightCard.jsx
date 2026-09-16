// frontend/src/components/AIInsightCard.jsx
import React from 'react';
import { CpuIcon, AlertTriangleIcon, ClockIcon, CheckCircleIcon } from './Icons';

export default function AIInsightCard({
  title = 'Operational Intelligence',
  category,
  priority,
  solution,
  confidence,
  estimatedTime,
  riskFactors,
  recommendation,
  description
}) {
  const confidencePercent = confidence
    ? Math.round(confidence > 1 ? confidence : confidence * 100)
    : 92;

  const getPriorityBadgeClass = (p) => {
    switch (p?.toLowerCase()) {
      case 'urgent':
        return 'badge-danger';
      case 'high':
        return 'badge-coral';
      case 'medium':
      case 'moderate':
        return 'badge-warning';
      case 'low':
        return 'badge-approved';
      default:
        return 'badge-info';
    }
  };

  return (
    <div className="card card-ai" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <CpuIcon size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-main)' }}>
              {title}
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '600' }}>
              Hostel Operational Diagnostic Engine
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {category && (
            <span className="badge badge-ai">
              {category}
            </span>
          )}
          {priority && (
            <span className={`badge ${getPriorityBadgeClass(priority)}`}>
              Priority: {priority}
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      {description && (
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem', lineHeight: '1.6' }}>
          {description}
        </p>
      )}

      {/* Suggested Solution / Recommendation */}
      {(solution || recommendation) && (
        <div
          style={{
            backgroundColor: 'var(--surface-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '0.85rem 1rem',
            marginBottom: '1rem'
          }}
        >
          <div style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircleIcon size={14} color="var(--primary)" />
            Recommended Protocol & Resolution
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-main)', fontWeight: '500' }}>
            {solution || recommendation}
          </div>
        </div>
      )}

      {/* Risk Factors */}
      {riskFactors && riskFactors.length > 0 && (
        <div style={{ marginBottom: '1rem', backgroundColor: 'var(--danger-bg)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--danger)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <AlertTriangleIcon size={14} color="var(--danger)" />
            Risk Factors Detected:
          </div>
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.825rem', color: 'var(--text-main)' }}>
            {riskFactors.map((rf, idx) => (
              <li key={idx} style={{ marginBottom: '0.2rem' }}>{rf}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Footer Details: Confidence & Resolution Time */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderTop: '1px solid var(--border-light)', paddingTop: '0.85rem', marginTop: '0.5rem' }}>
        <div style={{ minWidth: '180px', flex: 1, maxWidth: '280px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
            <span>Model Confidence</span>
            <span style={{ color: 'var(--primary)' }}>{confidencePercent}%</span>
          </div>
          <div style={{ width: '100%', height: '6px', background: 'var(--border-light)', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ width: `${confidencePercent}%`, height: '100%', background: 'var(--primary)', borderRadius: '999px' }}></div>
          </div>
        </div>

        {estimatedTime && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <ClockIcon size={14} color="var(--text-muted)" />
            <span>Turnaround Estimate:</span>
            <strong style={{ color: 'var(--text-main)' }}>{estimatedTime}</strong>
          </div>
        )}
      </div>
    </div>
  );
}
