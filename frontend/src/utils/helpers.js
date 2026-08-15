// frontend/src/utils/helpers.js
export const fmtTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
export const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
export const fmtDateTime = (d) => new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
export const timeAgo = (d) => {
  const diff = (Date.now() - new Date(d)) / 1000;
  if (diff < 60) return `${Math.round(diff)}s ago`;
  if (diff < 3600) return `${Math.round(diff/60)}m ago`;
  if (diff < 86400) return `${Math.round(diff/3600)}h ago`;
  return `${Math.round(diff/86400)}d ago`;
};
export const capitalize = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
export const titleCase = (s) => s ? s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : '';
export const occupancyColor = (pct) => pct >= 80 ? 'var(--danger)' : pct >= 60 ? 'var(--warning)' : 'var(--success)';
// IncidentSeverity enum serializes uppercase (e.g. "CRITICAL") — normalize first.
export const severityColor = (s) => ({ critical: 'var(--danger)', high: 'var(--warning)', medium: 'var(--info)', low: 'var(--success)' }[(s || '').toLowerCase()] || 'var(--text-2)');
// Bus/vehicle status enums serialize uppercase (e.g. "ACTIVE") — normalize first.
export const statusColor = (s) => ({ active: 'var(--success)', inactive: 'var(--text-3)', maintenance: 'var(--warning)', breakdown: 'var(--danger)', available: 'var(--success)', responding: 'var(--warning)', on_scene: 'var(--info)', dispatched: 'var(--warning)', en_route: 'var(--danger)', offline: 'var(--text-3)' }[(s || '').toLowerCase()] || 'var(--text-2)');
export const congestionColor = (level) => ({ free: 'var(--c-free)', moderate: 'var(--c-moderate)', heavy: 'var(--c-heavy)', severe: 'var(--c-severe)' }[level] || 'var(--text-2)');
export const downloadCSV = (rows, filename) => {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(','), ...rows.map(r => headers.map(h => `"${(r[h] ?? '').toString().replace(/"/g,'""')}"`).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
  a.download = filename + '.csv';
  a.click();
};
export const ROLE_META = {
  citizen:             { label: 'Citizen',           color: '#10b981', icon: '👤', path: '/citizen' },
  police:              { label: 'Traffic Police',    color: '#3b82f6', icon: '🚔', path: '/police' },
  transport_agency:    { label: 'Transport Agency',  color: '#f59e0b', icon: '🚌', path: '/transport' },
  emergency_services:  { label: 'Emergency',         color: '#f43f5e', icon: '🚑', path: '/emergency' },
  admin:               { label: 'System Admin',      color: '#7c3aed', icon: '⚙️', path: '/admin' },
};
