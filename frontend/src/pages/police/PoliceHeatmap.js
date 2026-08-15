// frontend/src/pages/police/PoliceHeatmap.js
import React, { useState } from 'react';
import { useSocket } from '../../contexts/SocketContext';
import { useIncidents } from '../../contexts/IncidentContext';
import LeafletMap from '../../components/common/LeafletMap';

export default function PoliceHeatmap() {
  const { iotData } = useSocket();
  const { activeIncidents } = useIncidents();
  const [hours, setHours] = useState('1');

  const zones = ['downtown','suburb','highway'].map(zone => {
    const s = iotData.filter(d => d.location?.zone === zone);
    const avg = s.length ? Math.round(s.reduce((a,d) => a + d.metrics.congestionScore, 0) / s.length) : 0;
    return { zone: zone.charAt(0).toUpperCase() + zone.slice(1), avg, count: s.length };
  });

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🔥 Congestion Heatmap</h1><p className="page-sub">Real-time congestion density across Hyderabad</p></div>
        <select className="input" value={hours} onChange={e => setHours(e.target.value)} style={{ width:'auto' }}>
          {['1','3','6','24'].map(h => <option key={h} value={h}>Last {h}h</option>)}
        </select>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:'1.1rem' }}>
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div className="card-header">Live Congestion Map</div>
          <LeafletMap sensors={iotData} incidents={activeIncidents} height="520px" />
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div className="card">
            <div style={{ fontSize:'0.72rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'var(--text-2)', marginBottom:'0.75rem' }}>By Zone</div>
            {zones.map(z => (
              <div key={z.zone} style={{ marginBottom:'1rem' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                  <span style={{ fontSize:'0.875rem', fontWeight:600 }}>{z.zone}</span>
                  <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.82rem', color:z.avg>60?'var(--danger)':z.avg>30?'var(--warning)':'var(--success)' }}>{z.avg}/100</span>
                </div>
                <div style={{ height:8, borderRadius:4, background:'var(--bg-surface)' }}>
                  <div style={{ height:'100%', width:`${z.avg}%`, background:z.avg>60?'var(--danger)':z.avg>30?'var(--warning)':'var(--success)', borderRadius:4, transition:'width 0.5s' }} />
                </div>
                <div style={{ fontSize:'0.7rem', color:'var(--text-3)', marginTop:2 }}>{z.count} sensors</div>
              </div>
            ))}
          </div>
          <div className="card">
            <div style={{ fontSize:'0.72rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'var(--text-2)', marginBottom:'0.75rem' }}>Sensor Distribution</div>
            {[{ label:'Free Flow', key:'free', color:'var(--success)' }, { label:'Moderate', key:'moderate', color:'var(--warning)' }, { label:'Heavy', key:'heavy', color:'var(--c-heavy)' }, { label:'Severe', key:'severe', color:'var(--danger)' }].map(s => {
              const count = iotData.filter(d => d.metrics?.congestionLevel === s.key).length;
              return (
                <div key={s.key} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0.45rem 0', borderBottom:'1px solid var(--border)' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:10, height:10, borderRadius:'50%', background:s.color }} />
                    <span style={{ fontSize:'0.855rem' }}>{s.label}</span>
                  </div>
                  <span style={{ fontWeight:700, fontFamily:'var(--font-mono)', color:s.color }}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
