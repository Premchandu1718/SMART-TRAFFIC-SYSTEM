// frontend/src/components/common/AlertBanner.js
import React, { useState } from 'react';
import { useSocket } from '../../contexts/SocketContext';

const SEVERITY_STYLES = {
  critical: { bg:'var(--danger-dim)', border:'rgba(244,63,94,0.4)', color:'var(--danger)', icon:'🚨' },
  warning:  { bg:'var(--warning-dim)', border:'rgba(245,158,11,0.4)', color:'var(--warning)', icon:'⚠️' },
  info:     { bg:'rgba(59,130,246,0.1)', border:'rgba(59,130,246,0.3)', color:'var(--info)', icon:'ℹ️' },
};

export default function AlertBanner() {
  const { alerts } = useSocket();
  const [dismissed, setDismissed] = useState(new Set());
  const visible = alerts.filter(a => a._isNew && !dismissed.has(a._id || a.id));
  if (!visible.length) return null;
  const latest = visible[0];
  // AlertSeverity enum serializes uppercase (e.g. "CRITICAL") whether the alert
  // arrives via REST or this socket push, since both send the same AlertResponse.
  const s = SEVERITY_STYLES[(latest.severity || '').toLowerCase()] || SEVERITY_STYLES.info;
  return (
    <div style={{ background:s.bg, border:`1px solid ${s.border}`, borderRadius:'var(--radius)', padding:'0.65rem 1rem', display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'0.75rem', animation:'slideIn 0.25s ease' }}>
      <span style={{ fontSize:'1.1rem' }}>{s.icon}</span>
      <div style={{ flex:1 }}>
        <span style={{ color:s.color, fontWeight:700, fontSize:'0.855rem' }}>{latest.title}</span>
        {latest.message && <span style={{ color:'var(--text-2)', fontSize:'0.82rem', marginLeft:8 }}>{latest.message}</span>}
      </div>
      {visible.length > 1 && (
        <span style={{ fontSize:'0.75rem', color:'var(--text-2)' }}>+{visible.length - 1} more</span>
      )}
      <button onClick={() => setDismissed(s => new Set([...s, latest._id || latest.id]))} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-2)', fontSize:'1rem', lineHeight:1 }}>✕</button>
    </div>
  );
}
