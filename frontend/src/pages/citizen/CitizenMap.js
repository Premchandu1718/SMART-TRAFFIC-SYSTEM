/* eslint-disable no-unused-vars */
// frontend/src/pages/citizen/CitizenMap.js
import React, { useState } from 'react';
import { useSocket } from '../../contexts/SocketContext';
import { useIncidents } from '../../contexts/IncidentContext';
import LeafletMap from '../../components/common/LeafletMap';
import IncidentForm from '../../components/common/IncidentForm';
import { titleCase, timeAgo, congestionColor } from '../../utils/helpers';

export default function CitizenMap() {
  const { iotData } = useSocket();
  const { activeIncidents } = useIncidents();
  const [showForm, setShowForm] = useState(false);
  const [selectedSensor, setSelectedSensor] = useState(null);
  const [layers, setLayers] = useState({ sensors:true, incidents:true });

  const toggle = (k) => setLayers(p => ({ ...p, [k]:!p[k] }));

  const liveSummary = {
    free:     iotData.filter(d => d.metrics?.congestionLevel === 'free').length,
    moderate: iotData.filter(d => d.metrics?.congestionLevel === 'moderate').length,
    heavy:    iotData.filter(d => d.metrics?.congestionLevel === 'heavy').length,
    severe:   iotData.filter(d => d.metrics?.congestionLevel === 'severe').length,
    avgSpeed: iotData.length ? Math.round(iotData.reduce((a,d) => a+(d.metrics?.averageSpeed||0),0)/iotData.length) : 0,
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">🗺️ Live City Map</h1>
          <p className="page-sub">Real-time traffic conditions across Hyderabad</p>
        </div>
        <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
          {/* Layer toggles */}
          {[{ k:'sensors', label:'Traffic Sensors', icon:'📡' }, { k:'incidents', label:'Incidents', icon:'⚠️' }].map(l => (
            <button key={l.k} className={`btn btn-sm ${layers[l.k] ? 'btn-primary' : 'btn-ghost'}`} onClick={() => toggle(l.k)}>
              {l.icon} {l.label}
            </button>
          ))}
          <button className="btn btn-danger btn-sm" onClick={() => setShowForm(true)}>⚠️ Report Issue</button>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:'1.1rem' }}>
        {/* Map */}
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div className="card-header">
            Live Traffic Feed
            <span style={{ color:'var(--success)', fontSize:'0.72rem' }}>● {iotData.length} sensors active</span>
          </div>
          <LeafletMap
            sensors={layers.sensors ? iotData : []}
            incidents={layers.incidents ? activeIncidents : []}
            height="520px"
            onSensorClick={setSelectedSensor}
          />
        </div>

        {/* Sidebar */}
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {/* Congestion summary */}
          <div className="card">
            <div style={{ fontSize:'0.72rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'var(--text-2)', marginBottom:'0.75rem' }}>Congestion Summary</div>
            {[
              { label:'Free Flow',  key:'free',     color:'var(--c-free)' },
              { label:'Moderate',   key:'moderate', color:'var(--c-moderate)' },
              { label:'Heavy',      key:'heavy',    color:'var(--c-heavy)' },
              { label:'Severe',     key:'severe',   color:'var(--danger)' },
            ].map(s => (
              <div key={s.key} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.4rem 0', borderBottom:'1px solid var(--border)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div style={{ width:10, height:10, borderRadius:'50%', background:s.color }} />
                  <span style={{ fontSize:'0.855rem' }}>{s.label}</span>
                </div>
                <span style={{ fontFamily:'var(--font-mono)', fontWeight:700, color:s.color }}>{liveSummary[s.key]}</span>
              </div>
            ))}
            <div style={{ marginTop:'0.75rem', padding:'0.5rem', background:'var(--bg-surface)', borderRadius:8, textAlign:'center' }}>
              <div style={{ fontFamily:'var(--font-mono)', fontSize:'1.4rem', fontWeight:800, color:'var(--primary)' }}>{liveSummary.avgSpeed}</div>
              <div style={{ fontSize:'0.72rem', color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.05em' }}>km/h city avg</div>
            </div>
          </div>

          {/* Selected sensor detail */}
          {selectedSensor && (
            <div className="card" style={{ borderColor:'var(--primary-border)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.5rem' }}>
                <span style={{ fontWeight:700, fontSize:'0.875rem' }}>{selectedSensor.location?.name}</span>
                <button style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-2)' }} onClick={() => setSelectedSensor(null)}>✕</button>
              </div>
              <div style={{ fontSize:'0.75rem', color:'var(--text-2)', marginBottom:'0.75rem' }}>{selectedSensor.location?.road}</div>
              {[
                { label:'Congestion', value: <span className={`badge badge-${selectedSensor.metrics?.congestionLevel}`}>{selectedSensor.metrics?.congestionLevel}</span> },
                { label:'Score', value:`${selectedSensor.metrics?.congestionScore}/100` },
                { label:'Vehicles', value:`${selectedSensor.metrics?.vehicleCount}` },
                { label:'Avg Speed', value:`${selectedSensor.metrics?.averageSpeed} km/h` },
                { label:'Wait Time', value:`${selectedSensor.metrics?.waitTime}s` },
              ].map(r => (
                <div key={r.label} style={{ display:'flex', justifyContent:'space-between', padding:'0.3rem 0', borderBottom:'1px solid var(--border)', fontSize:'0.82rem' }}>
                  <span style={{ color:'var(--text-2)' }}>{r.label}</span>
                  <span style={{ fontWeight:600 }}>{r.value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Active incidents */}
          <div className="card" style={{ padding:0 }}>
            <div className="card-header">Active Incidents <span style={{ color:'var(--text-3)' }}>{activeIncidents.length}</span></div>
            <div style={{ maxHeight:220, overflowY:'auto' }}>
              {activeIncidents.length === 0 ? (
                <div className="empty-state" style={{ padding:'1.25rem' }}><div className="icon">✅</div><p style={{ fontSize:'0.8rem' }}>All clear</p></div>
              ) : activeIncidents.slice(0,6).map(inc => (
                <div key={inc.id} style={{ padding:'0.6rem 1rem', borderBottom:'1px solid var(--border)', display:'flex', gap:'0.5rem', alignItems:'flex-start' }}>
                  <span style={{ fontSize:'1rem' }}>⚠️</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:'0.8rem', fontWeight:600 }}>{titleCase(inc.type)}</div>
                    <div style={{ fontSize:'0.72rem', color:'var(--text-2)' }}>{inc.location?.name} · {timeAgo(inc.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showForm && <IncidentForm onSuccess={() => setShowForm(false)} onCancel={() => setShowForm(false)} />}
    </div>
  );
}
