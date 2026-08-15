// frontend/src/pages/transport/TransportSchedule.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useBuses } from '../../contexts/BusContext';

export default function TransportSchedule() {
  const { routes } = useBuses();
  const [selectedRoute, setSelectedRoute] = useState('');
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedRoute) return;
    setLoading(true);
    // ApiResponseWrapper wraps every controller response as { success, data: <body> },
    // and ScheduleResponse itself carries a `schedule` array, so it's data.data.schedule.
    api.get(`/buses/routes/${selectedRoute}/schedule`).then(r => setSchedule(r.data.data?.schedule || [])).catch(() => {}).finally(() => setLoading(false));
  }, [selectedRoute]);

  const STATUS_STYLES = { on_time:{ color:'var(--success)', label:'On Time' }, delayed:{ color:'var(--warning)', label:'Delayed' }, scheduled:{ color:'var(--text-2)', label:'Scheduled' }, boarding:{ color:'var(--primary)', label:'Boarding' } };

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🕐 Schedule & Timetable</h1><p className="page-sub">View and manage route timetables</p></div>
      </div>

      <div className="card" style={{ padding:'1rem' }}>
        <label>Select Route</label>
        <select className="input" value={selectedRoute} onChange={e => setSelectedRoute(e.target.value)} style={{ maxWidth:400 }}>
          <option value="">Choose a route…</option>
          {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </div>

      {selectedRoute && (
        <div className="card" style={{ padding:0 }}>
          <div className="card-header">
            Timetable — {routes.find(r=>r.id===selectedRoute)?.name}
            <span style={{ color:'var(--text-3)' }}>{schedule.length} departures</span>
          </div>
          {loading ? (
            <div className="loading-block"><div className="spinner" /></div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:'0.75rem', padding:'1.25rem' }}>
              {schedule.map((s, i) => {
                const ss = STATUS_STYLES[s.status] || STATUS_STYLES.scheduled;
                return (
                  <div key={i} style={{ padding:'0.75rem', background:'var(--bg-surface)', borderRadius:10, border:`1px solid var(--border)`, borderLeft:`3px solid ${ss.color}` }}>
                    <div style={{ fontFamily:'var(--font-mono)', fontSize:'1.1rem', fontWeight:800, color:ss.color }}>{s.departureTime}</div>
                    <div style={{ fontSize:'0.75rem', color:ss.color, fontWeight:700, marginTop:2 }}>{ss.label}</div>
                    {s.delay > 0 && <div style={{ fontSize:'0.72rem', color:'var(--warning)' }}>+{s.delay} min delay</div>}
                    <div style={{ marginTop:'0.4rem', height:5, borderRadius:3, background:'var(--bg-hover)' }}>
                      <div style={{ height:'100%', width:`${s.passengerLoad}%`, background:s.passengerLoad>=80?'var(--danger)':s.passengerLoad>=60?'var(--warning)':'var(--success)', borderRadius:3 }} />
                    </div>
                    <div style={{ fontSize:'0.68rem', color:'var(--text-3)', marginTop:2 }}>{s.passengerLoad}% load</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {!selectedRoute && (
        <div className="card empty-state"><div className="icon">🕐</div><p>Select a route to view its timetable</p></div>
      )}
    </div>
  );
}
