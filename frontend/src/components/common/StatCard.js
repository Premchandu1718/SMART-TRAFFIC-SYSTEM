// frontend/src/components/common/StatCard.js
import React from 'react';

export default function StatCard({ title, value, subtitle, icon, color = 'var(--primary)', trend, trendLabel, loading, onClick }) {
  return (
    <div className="card fade-up" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'0.75rem' }}>
        <div style={{ flex:1, minWidth:0 }}>
          <p style={{ fontSize:'0.72rem', color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.08em', fontWeight:700, marginBottom:'0.4rem' }}>{title}</p>
          {loading ? (
            <div className="skeleton" style={{ height:32, width:80, marginBottom:4 }} />
          ) : (
            <div style={{ fontSize:'1.9rem', fontWeight:800, color, fontFamily:'var(--font-mono)', lineHeight:1.1 }}>{value}</div>
          )}
          {subtitle && <p style={{ fontSize:'0.78rem', color:'var(--text-2)', marginTop:4 }}>{subtitle}</p>}
        </div>
        <div style={{ width:44, height:44, borderRadius:12, background:`${color}18`, border:`1px solid ${color}30`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem', flexShrink:0 }}>
          {icon}
        </div>
      </div>
      {trend !== undefined && (
        <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:'0.75rem', marginTop:'0.75rem', paddingTop:'0.75rem', borderTop:'1px solid var(--border)' }}>
          <span style={{ color: trend >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight:700 }}>
            {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%
          </span>
          <span style={{ color:'var(--text-2)' }}>{trendLabel || 'vs last hour'}</span>
        </div>
      )}
    </div>
  );
}
