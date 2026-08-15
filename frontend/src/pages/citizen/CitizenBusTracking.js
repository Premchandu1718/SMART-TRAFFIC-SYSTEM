// frontend/src/pages/citizen/CitizenBusTracking.js
import React, { useState } from 'react';
import { useBuses } from '../../contexts/BusContext';
import { useSocket } from '../../contexts/SocketContext';
import LeafletMap from '../../components/common/LeafletMap';
import { PageLoader } from '../../components/common/LoadingSkeleton';

export default function CitizenBusTracking() {
  const { buses, routes, loading } = useBuses();
  const { buses: liveBusMap } = useSocket();
  const [filterRoute, setFilterRoute] = useState('all');
  const [selected, setSelected] = useState(null);

  // Merge live GPS updates into bus list
  const liveBuses = buses.map(b => {
    const live = liveBusMap[b.busId];
    return live ? { ...b, currentLocation: { lat: live.lat, lng: live.lng }, currentSpeed: live.speed, currentPassengers: live.passengers, nextStop: live.nextStop } : b;
  });

  const filtered = filterRoute === 'all' ? liveBuses : liveBuses.filter(b => b.assignedRoute?.id === filterRoute || b.assignedRoute === filterRoute);

  const occupancyColor = (pct) => pct >= 80 ? 'var(--danger)' : pct >= 60 ? 'var(--warning)' : 'var(--success)';
  // Backend BusStatus enum serializes as e.g. "ACTIVE" — compare case-insensitively.
  const statusOf = (b) => (b.status || '').toLowerCase();

  if (loading) return <PageLoader />;

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🚌 Live Bus Tracking</h1><p className="page-sub">{liveBuses.filter(b=>statusOf(b)==='active').length} buses active across Hyderabad</p></div>
        <select className="input" value={filterRoute} onChange={e => setFilterRoute(e.target.value)} style={{ width:'auto' }}>
          <option value="all">All Routes</option>
          {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:'1.1rem' }}>
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div className="card-header">Live Bus Map <span style={{ color:'var(--success)', fontSize:'0.72rem' }}>● GPS Updated every 3s</span></div>
          <LeafletMap buses={filtered} height="500px" onBusClick={setSelected} />
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {/* Selected bus */}
          {selected && (
            <div className="card" style={{ borderColor:'var(--primary-border)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.5rem' }}>
                <span style={{ fontWeight:700 }}>🚌 {selected.busId}</span>
                <button style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-2)' }} onClick={() => setSelected(null)}>✕</button>
              </div>
              {(() => {
                const live = liveBusMap[selected.busId] || {};
                const pct = Math.round(((live.passengers || selected.currentPassengers || 0) / (selected.capacityTotal || 50)) * 100);
                return (
                  <>
                    <div style={{ display:'flex', flexDirection:'column', gap:6, fontSize:'0.82rem' }}>
                      {[
                        ['Route', selected.assignedRoute?.name || '—'],
                        ['Status', selected.status],
                        ['Speed', `${live.speed || selected.currentSpeed || 0} km/h`],
                        ['Next Stop', live.nextStop || selected.nextStop || '—'],
                        ['Passengers', `${live.passengers || selected.currentPassengers || 0}/${selected.capacityTotal || 50}`],
                      ].map(([l,v]) => (
                        <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'0.3rem 0', borderBottom:'1px solid var(--border)' }}>
                          <span style={{ color:'var(--text-2)' }}>{l}</span>
                          <span style={{ fontWeight:600 }}>{v}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop:'0.75rem' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.75rem', marginBottom:4 }}>
                        <span style={{ color:'var(--text-2)' }}>Occupancy</span>
                        <span style={{ color: occupancyColor(pct), fontWeight:700 }}>{pct}%</span>
                      </div>
                      <div style={{ height:8, borderRadius:4, background:'var(--bg-surface)' }}>
                        <div style={{ height:'100%', width:`${pct}%`, background:occupancyColor(pct), borderRadius:4, transition:'width 0.5s' }} />
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* Bus list */}
          <div className="card" style={{ padding:0, flex:1 }}>
            <div className="card-header">All Buses</div>
            <div style={{ maxHeight:380, overflowY:'auto' }}>
              {filtered.map(b => {
                const live = liveBusMap[b.busId] || {};
                const pct = Math.round(((live.passengers || b.currentPassengers || 0) / (b.capacityTotal || 50)) * 100);
                return (
                  <div key={b.id} onClick={() => setSelected(b)} style={{ padding:'0.7rem 1rem', borderBottom:'1px solid var(--border)', cursor:'pointer', transition:'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background='var(--bg-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:3 }}>
                      <span style={{ fontWeight:700, fontSize:'0.855rem' }}>🚌 {b.busId}</span>
                      <span style={{ fontSize:'0.7rem', color: statusOf(b)==='active'?'var(--success)':'var(--text-3)', fontWeight:600, textTransform:'uppercase' }}>{b.status}</span>
                    </div>
                    <div style={{ fontSize:'0.75rem', color:'var(--text-2)', marginBottom:4 }}>{b.assignedRoute?.name || 'No route assigned'}</div>
                    <div style={{ height:5, borderRadius:3, background:'var(--bg-surface)' }}>
                      <div style={{ height:'100%', width:`${pct}%`, background:occupancyColor(pct), borderRadius:3 }} />
                    </div>
                    <div style={{ fontSize:'0.7rem', color:'var(--text-3)', marginTop:2 }}>{pct}% occupied · {live.speed || b.currentSpeed || 0} km/h</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
