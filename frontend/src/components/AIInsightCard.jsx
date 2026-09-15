// frontend/src/components/AIInsightCard.jsx
import React from 'react';

export default function AIInsightCard({
  title = 'AI Operational Insight',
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
        return 'badge-urgent';
      case 'high':
        return 'badge-high';
      case 'medium':
      case 'moderate':
        return 'badge-medium';
      case 'low':
        return 'badge-low';
      default:
        return 'badge-info';
    }
  };

  return (
    <div className="card card-ai" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'var(--ai-gradient)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.9rem',
              boxShadow: '0 2px 8px rgba(168, 85, 247, 0.3)'
            }}
          >
            ✦
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-main)' }}>
              {title}
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#7c3aed', fontWeight: '600' }}>
              Hostel AI Engine Analysis
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {category && (
            <span className="badge badge-ai">
              🏷️ {category}
            </span>
          )}
          {priority && (
            <span className={`badge ${getPriorityBadgeClass(priority)}`}>
              ⚡ {priority}
            </span>
          )}
        </div>
      </div>

      {/* Description or Text */}
      {description && (
        <p style={{ fontSize: '0.875rem', color: '#334155', marginBottom: '1rem', lineHeight: '1.5' }}>
          {description}
        </p>
      )}

      {/* Suggested Solution / Recommendation */}
      {(solution || recommendation) && (
        <div
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.85)',
            border: '1px solid rgba(168, 85, 247, 0.2)',
            borderRadius: 'var(--radius-md)',
            padding: '0.85rem 1rem',
            marginBottom: '1rem'
          }}
        >
          <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#6b21a8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
            💡 Recommended Action / Solution
          </div>
          <div style={{ fontSize: '0.875rem', color: '#1e1b4b', fontWeight: '500' }}>
            {solution || recommendation}
          </div>
        </div>
      )}

      {/* Risk Factors */}
      {riskFactors && riskFactors.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#991b1b', marginBottom: '0.35rem' }}>
            ⚠️ Risk Factors Detected:
          </div>
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.825rem', color: '#475569' }}>
            {riskFactors.map((rf, idx) => (
              <li key={idx} style={{ marginBottom: '0.2rem' }}>{rf}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Footer Details: Confidence Meter & Resolution Time */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
        <div style={{ minWidth: '180px', flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)' }}>
            <span>Model Confidence</span>
            <span style={{ color: '#7c3aed' }}>{confidencePercent}%</span>
          </div>
          <div className="confidence-bar-wrapper">
            <div className="confidence-bar-fill" style={{ width: `${confidencePercent}%` }}></div>
          </div>
        </div>

        {estimatedTime && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span>⏱️ Estimated Resolution:</span>
            <strong style={{ color: 'var(--text-main)' }}>{estimatedTime}</strong>
          </div>
        )}
      </div>
    </div>
  );
}
