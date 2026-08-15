// frontend/src/components/common/NotificationDropdown.js
import React, { useEffect, useRef } from 'react';
import { useNotifications } from '../../contexts/NotificationContext';
import { timeAgo } from '../../utils/helpers';

const TYPE_ICONS = { INCIDENT:'⚠️', ALERT:'📢', BUS_DELAY:'🚌', PARKING:'🅿️', TICKET:'🎫', SYSTEM:'⚙️', EMERGENCY:'🚨' };

export default function NotificationDropdown({ onClose }) {
  const { notifications, unread, markAllRead } = useNotifications();
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onClose]);

  return (
    <div ref={ref} style={styles.panel} className="fade-in">
      <div style={styles.header}>
        <span style={{ fontWeight:700, fontSize:'0.85rem', fontFamily:'var(--font-display)' }}>
          Notifications {unread > 0 && <span style={styles.unreadBadge}>{unread}</span>}
        </span>
        <div style={{ display:'flex', gap:'0.5rem', alignItems:'center' }}>
          {unread > 0 && <button style={styles.markBtn} onClick={markAllRead}>Mark all read</button>}
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>
      </div>
      <div style={{ maxHeight:360, overflowY:'auto' }}>
        {notifications.length === 0 ? (
          <div className="empty-state" style={{ padding:'1.5rem' }}>
            <div className="icon">🔕</div>
            <p style={{ fontSize:'0.82rem' }}>No notifications yet</p>
          </div>
        ) : notifications.slice(0, 15).map(n => (
          <div key={n.id} style={{ ...styles.item, background: n.isRead ? 'transparent' : 'var(--bg-surface)' }}>
            <div style={styles.itemIcon}>{TYPE_ICONS[n.type] || '📬'}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:'0.82rem', fontWeight: n.isRead ? 400 : 600 }}>{n.title}</div>
              {n.message && <div style={{ fontSize:'0.75rem', color:'var(--text-2)', marginTop:2 }}>{n.message}</div>}
              <div style={{ fontSize:'0.7rem', color:'var(--text-3)', marginTop:3 }}>{timeAgo(n.timestamp)}</div>
            </div>
            {!n.isRead && <div style={styles.unreadDot} />}
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  panel: { position:'absolute', right:0, top:'110%', width:320, background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', boxShadow:'var(--shadow-lg)', zIndex:999 },
  header: { display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0.8rem 1rem', borderBottom:'1px solid var(--border)' },
  closeBtn: { background:'none', border:'none', cursor:'pointer', color:'var(--text-2)', fontSize:'1rem', lineHeight:1 },
  markBtn: { background:'none', border:'none', cursor:'pointer', color:'var(--primary)', fontSize:'0.72rem', fontWeight:600 },
  unreadBadge: { display:'inline-flex', alignItems:'center', justifyContent:'center', width:18, height:18, borderRadius:'50%', background:'var(--primary)', color:'#070b14', fontSize:'0.65rem', fontWeight:700, marginLeft:4 },
  item: { display:'flex', alignItems:'flex-start', gap:'0.6rem', padding:'0.7rem 1rem', borderBottom:'1px solid var(--border)', transition:'background var(--t)' },
  itemIcon: { fontSize:'1.1rem', marginTop:1, flexShrink:0 },
  unreadDot: { width:7, height:7, borderRadius:'50%', background:'var(--primary)', marginTop:5, flexShrink:0 },
};