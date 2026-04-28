import React from 'react';

const Loader = ({ fullScreen, size = 'md' }) => {
  const sizes = { sm: 20, md: 36, lg: 56 };
  const s = sizes[size];
  if (fullScreen) return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', zIndex: 9999, flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 56, height: 56, border: '3px solid var(--border)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Loading WedPerfect...</p>
    </div>
  );
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <div style={{ width: s, height: s, border: `3px solid var(--border)`, borderTop: `3px solid var(--primary)`, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );
};

export default Loader;
