// frontend/src/components/common/Navbar.js
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { useTheme } from '../../contexts/ThemeContext';
import { ROLE_META, fmtTime } from '../../utils/helpers';
import NotificationDropdown from './NotificationDropdown';

export default function Navbar({ sidebarCollapsed, onToggleSidebar }) {
  const { user, logout } = useAuth();
  const { connected, unreadAlerts, alerts, markAlertsRead } = useSocket();
  const { theme, toggleTheme } = useTheme();
  const [clock, setClock] = useState(new Date());
  const [showAlerts, setShowAlerts] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const alertRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (alertRef.current && !alertRef.current.contains(e.target)) {
        setShowAlerts(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const meta = ROLE_META[user?.role] || {};
  const fmtClock = clock.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const fmtClockDate = clock.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' });

  // AlertSeverity enum serializes uppercase (e.g. "CRITICAL") — normalize to match.
  const SEVERITY_COLORS = { critical: 'var(--danger)', warning: 'var(--warning)', info: 'var(--info)' };
  const severityColorOf = (a) => SEVERITY_COLORS[(a.severity || '').toLowerCase()] || 'var(--info)';

  return (
    <header style={styles.navbar}>
      {/* Left */}
      <div style={styles.left}>
        <button className="btn btn-ghost btn-icon" onClick={onToggleSidebar} title="Toggle sidebar" style={{ fontSize:'1.1rem' }}>
          {sidebarCollapsed ? '☰' : '✕'}
        </button>

        {/* Connection status */}
        <div style={styles.connStatus} title={connected ? 'Live — real-time data active' : 'Reconnecting...'}>
          <div className={`dot ${connected ? 'dot-online' : 'dot-danger'}`} />
          <span style={{ fontSize:'0.75rem', color: connected ? 'var(--success)' : 'var(--danger)', fontWeight:600 }}>
            {connected ? 'Live' : 'Offline'}
          </span>
        </div>
      </div>

      {/* Center — clock */}
      <div style={styles.clock}>
        <span style={{ fontFamily:'var(--font-mono)', fontSize:'1rem', fontWeight:600, color:'var(--text-1)' }}>{fmtClock}</span>
        <span style={{ fontSize:'0.72rem', color:'var(--text-2)', marginLeft:8 }}>{fmtClockDate}</span>
      </div>

      {/* Right */}
      <div style={styles.right}>
        {/* Theme toggle */}
        <button className="btn btn-ghost btn-icon" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {/* Notifications (bell) */}
        <div style={{ position:'relative' }}>
          <button className="btn btn-ghost btn-icon" onClick={() => { setShowNotifs(s => !s); setShowAlerts(false); }}>
            🔔
            {unreadAlerts > 0 && <span style={styles.badge}>{unreadAlerts > 9 ? '9+' : unreadAlerts}</span>}
          </button>
          {showNotifs && <NotificationDropdown onClose={() => setShowNotifs(false)} />}
        </div>

        {/* Alerts panel */}
        <div ref={alertRef} style={{ position:'relative' }}>
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => { setShowAlerts(s => !s); if (!showAlerts) markAlertsRead(); setShowNotifs(false); }}
            title="System Alerts"
          >
            📢
            {alerts.filter(a => a._isNew).length > 0 && (
              <span style={{ ...styles.badge, background:'var(--warning)' }}>
                {alerts.filter(a => a._isNew).length}
              </span>
            )}
          </button>

          {showAlerts && (
            <div style={styles.dropdown} className="fade-in">
              <div style={styles.dropdownHeader}>
                <span style={{ fontWeight:700, fontSize:'0.85rem', fontFamily:'var(--font-display)' }}>System Alerts</span>
                <button style={styles.closeBtn} onClick={() => setShowAlerts(false)}>✕</button>
              </div>
              <div style={{ maxHeight:320, overflowY:'auto' }}>
                {alerts.length === 0 ? (
                  <div className="empty-state" style={{ padding:'1.5rem' }}>
                    <div className="icon">📭</div>
                    <p style={{ fontSize:'0.82rem' }}>No active alerts</p>
                  </div>
                ) : alerts.slice(0, 10).map((a, i) => (
                  <div key={a.id || i} style={styles.alertItem}>
                    <div style={{ ...styles.alertDot, background: severityColorOf(a) }} />
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:'0.82rem', fontWeight:600 }}>{a.title}</div>
                      {a.message && <div style={{ fontSize:'0.75rem', color:'var(--text-2)', marginTop:2 }}>{a.message}</div>}
                      <div style={{ fontSize:'0.7rem', color:'var(--text-3)', marginTop:2 }}>
                        {a.createdAt ? fmtTime(a.createdAt) : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Role chip + user */}
        <div style={styles.userArea}>
          <div style={{ ...styles.roleChip, background:`${meta.color}18`, color:meta.color, borderColor:`${meta.color}30` }}>
            {meta.icon} {meta.label}
          </div>
          <div style={{ width:30, height:30, borderRadius:'50%', background:`${meta.color}30`, color:meta.color, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.85rem', flexShrink:0 }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
        </div>

        <button className="btn btn-ghost btn-sm" onClick={logout} style={{ fontSize:'0.78rem' }}>
          Sign out
        </button>
      </div>
    </header>
  );
}

const styles = {
  navbar: { height:'var(--topbar)', background:'var(--bg-card)', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 1.25rem', position:'sticky', top:0, zIndex:90, gap:'1rem' },
  left: { display:'flex', alignItems:'center', gap:'0.75rem' },
  right: { display:'flex', alignItems:'center', gap:'0.5rem' },
  clock: { display:'flex', alignItems:'center', position:'absolute', left:'50%', transform:'translateX(-50%)' },
  connStatus: { display:'flex', alignItems:'center', gap:5, cursor:'default', padding:'3px 8px', borderRadius:6, background:'var(--bg-surface)' },
  badge: { position:'absolute', top:-5, right:-5, background:'var(--danger)', color:'#fff', fontSize:'0.6rem', fontWeight:700, width:16, height:16, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', lineHeight:1 },
  dropdown: { position:'absolute', right:0, top:'110%', width:320, background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', boxShadow:'var(--shadow-lg)', zIndex:999 },
  dropdownHeader: { display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0.8rem 1rem', borderBottom:'1px solid var(--border)' },
  closeBtn: { background:'none', border:'none', cursor:'pointer', color:'var(--text-2)', fontSize:'1rem', lineHeight:1 },
  alertItem: { display:'flex', alignItems:'flex-start', gap:'0.6rem', padding:'0.7rem 1rem', borderBottom:'1px solid var(--border)', transition:'background var(--t)' },
  alertDot: { width:8, height:8, borderRadius:'50%', marginTop:5, flexShrink:0 },
  userArea: { display:'flex', alignItems:'center', gap:'0.5rem' },
  roleChip: { fontSize:'0.68rem', fontWeight:700, padding:'3px 9px', borderRadius:20, border:'1px solid', textTransform:'uppercase', letterSpacing:'0.05em' },
};