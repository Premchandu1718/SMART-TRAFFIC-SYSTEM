// frontend/src/components/common/IncidentForm.js
import React, { useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useIncidents } from '../../contexts/IncidentContext';

const TYPES = [
  { value:'accident',     label:'💥 Accident',       color:'#f43f5e' },
  { value:'breakdown',    label:'🔧 Breakdown',       color:'#f97316' },
  { value:'road_closure', label:'🚧 Road Closure',    color:'#f59e0b' },
  { value:'flooding',     label:'🌊 Flooding',        color:'#3b82f6' },
  { value:'fire',         label:'🔥 Fire',            color:'#f43f5e' },
  { value:'medical',      label:'🏥 Medical',         color:'#ec4899' },
  { value:'pothole',      label:'🕳️ Pothole',         color:'#84cc16' },
  { value:'signal_fault', label:'🚦 Signal Fault',   color:'#f59e0b' },
];
const SEVS = [
  { value:'low',      color:'var(--success)' },
  { value:'medium',   color:'var(--warning)' },
  { value:'high',     color:'var(--c-heavy)' },
  { value:'critical', color:'var(--danger)' },
];
const QUICK_LOCS = [
  { name:'Hitech City Junction',     lat:17.4504, lng:78.3808 },
  { name:'Ameerpet X Roads',         lat:17.4338, lng:78.4476 },
  { name:'Banjara Hills Rd 36',      lat:17.4156, lng:78.4480 },
  { name:'MGBS Bus Depot',           lat:17.3840, lng:78.4754 },
  { name:'Secunderabad Clock Tower', lat:17.4399, lng:78.4983 },
  { name:'Charminar Crossing',       lat:17.3616, lng:78.4747 },
];

export default function IncidentForm({ onSuccess, onCancel }) {
  const { addIncident } = useIncidents();
  const [form, setForm] = useState({ type:'accident', severity:'medium', locationName:'', lat:'', lng:'', description:'', affectedRoutes:'' });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]:v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.locationName || !form.lat || !form.lng) return toast.error('Please select a location');
    setLoading(true);
    try {
      const { data } = await api.post('/incidents', {
        type: form.type, severity: form.severity,
        locationName: form.locationName, lat: +form.lat, lng: +form.lng,
        description: form.description,
        affectedRoutes: form.affectedRoutes ? form.affectedRoutes.split(',').map(s => s.trim()) : [],
      });
      // ApiResponseWrapper wraps every controller response as { success, data: <body> },
      // so the actual IncidentResponse is one level deeper than the axios payload.
      const incident = data.data;
      addIncident(incident);
      toast.success('Incident reported successfully');
      onSuccess?.(incident);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to report');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onCancel?.()}>
      <div className="modal">
        <div className="modal-header">
          <h3 style={{ fontFamily:'var(--font-display)', fontSize:'1rem' }}>⚠️ Report Incident</h3>
          <button style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-2)', fontSize:'1.1rem' }} onClick={onCancel}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            <div>
              <label>Incident Type</label>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'0.4rem' }}>
                {TYPES.map(t => (
                  <button type="button" key={t.value} onClick={() => set('type', t.value)}
                    style={{ padding:'0.45rem 0.3rem', borderRadius:8, border:`2px solid ${form.type===t.value ? t.color : 'var(--border)'}`, background:form.type===t.value ? `${t.color}18` : 'var(--bg-surface)', cursor:'pointer', fontSize:'0.7rem', fontWeight:600, color:form.type===t.value ? t.color : 'var(--text-2)', transition:'all 0.15s' }}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label>Severity</label>
              <div style={{ display:'flex', gap:'0.4rem' }}>
                {SEVS.map(s => (
                  <button type="button" key={s.value} onClick={() => set('severity', s.value)}
                    style={{ flex:1, padding:'0.4rem', borderRadius:8, border:`2px solid ${form.severity===s.value ? s.color : 'var(--border)'}`, background:form.severity===s.value ? `${s.color}18` : 'var(--bg-surface)', cursor:'pointer', fontWeight:700, fontSize:'0.78rem', color:form.severity===s.value ? s.color : 'var(--text-2)', textTransform:'capitalize', transition:'all 0.15s' }}>
                    {s.value}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label>Location</label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'0.35rem', marginBottom:'0.5rem' }}>
                {QUICK_LOCS.map(l => (
                  <button type="button" key={l.name} onClick={() => setForm(p => ({ ...p, locationName:l.name, lat:l.lat, lng:l.lng }))}
                    style={{ padding:'3px 9px', borderRadius:20, fontSize:'0.72rem', fontWeight:600, border:`1px solid ${form.locationName===l.name ? 'var(--primary)' : 'var(--border)'}`, background:form.locationName===l.name ? 'var(--primary-dim)' : 'var(--bg-surface)', color:form.locationName===l.name ? 'var(--primary)' : 'var(--text-2)', cursor:'pointer', transition:'all 0.15s' }}>
                    {l.name}
                  </button>
                ))}
              </div>
              <input className="input" placeholder="Or type location name…" value={form.locationName} onChange={e => set('locationName', e.target.value)} required />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
              <div><label>Latitude</label><input className="input" type="number" step="any" placeholder="17.385" value={form.lat} onChange={e => set('lat', e.target.value)} required /></div>
              <div><label>Longitude</label><input className="input" type="number" step="any" placeholder="78.4867" value={form.lng} onChange={e => set('lng', e.target.value)} required /></div>
            </div>
            <div>
              <label>Description</label>
              <textarea className="input" rows={3} placeholder="Describe the incident…" value={form.description} onChange={e => set('description', e.target.value)} style={{ resize:'vertical' }} />
            </div>
            <div>
              <label>Affected Routes (comma-separated)</label>
              <input className="input" placeholder="NH-44, Ring Road, Jubilee Hills Rd" value={form.affectedRoutes} onChange={e => set('affectedRoutes', e.target.value)} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
            <button type="submit" className="btn btn-danger" disabled={loading}>
              {loading ? <><span className="spinner" style={{ width:15, height:15, borderWidth:2 }} /> Reporting…</> : '⚠️ Report Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}