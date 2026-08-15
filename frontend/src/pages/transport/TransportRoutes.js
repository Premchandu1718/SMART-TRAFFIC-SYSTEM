// frontend/src/pages/transport/TransportRoutes.js
import React, { useState } from 'react';
import { useBuses } from '../../contexts/BusContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LeafletMap from '../../components/common/LeafletMap';

export default function TransportRoutes() {
  const { routes, fetchRoutes } = useBuses();
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ routeId:'', name:'', type:'bus', frequency:15, firstDeparture:'06:00', lastDeparture:'22:00', fare:20 });
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await api.post('/buses/routes', form); toast.success('Route created'); fetchRoutes(); setShowAdd(false); }
    catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🗺️ Route Management</h1><p className="page-sub">{routes.length} routes configured</p></div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(s=>!s)}>+ New Route</button>
      </div>

      {showAdd && (
        <div className="card">
          <div style={{ fontWeight:700, marginBottom:'0.75rem', fontFamily:'var(--font-display)' }}>Create New Route</div>
          <form onSubmit={handleAdd} style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:'0.75rem', alignItems:'end' }}>
            {[['routeId','Route ID','RT-005'],['name','Route Name','Origin → Dest'],['frequency','Frequency (min)','15'],['firstDeparture','First Departure','06:00'],['lastDeparture','Last Departure','22:00'],['fare','Fare (₹)','20']].map(([k,l,p]) => (
              <div key={k}><label>{l}</label><input className="input" placeholder={p} value={form[k]} onChange={e=>setForm(pr=>({...pr,[k]:e.target.value}))} required /></div>
            ))}
            <div><label>Type</label>
              <select className="input" value={form.type} onChange={e=>setForm(pr=>({...pr,type:e.target.value}))}>
                {['bus','metro','minibus'].map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving} style={{ justifyContent:'center' }}>
              {saving ? <span className="spinner" style={{ width:14, height:14, borderWidth:2 }} /> : 'Create Route'}
            </button>
          </form>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:'1.1rem' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
          {routes.map(r => (
            <div key={r.id} className="card" style={{ cursor:'pointer', borderColor:selected?.id===r.id?'var(--primary)':'var(--border)' }} onClick={() => setSelected(r)}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.5rem' }}>
                <div>
                  <div style={{ fontWeight:700 }}>{r.name}</div>
                  <div style={{ fontSize:'0.75rem', color:'var(--text-2)', marginTop:2 }}>
                    {r.routeId} · {r.stops?.length || 0} stops · {r.totalDistance || '—'} km
                  </div>
                </div>
                <div style={{ display:'flex', gap:'0.5rem', alignItems:'center' }}>
                  <span className={`badge badge-${r.type === 'metro' ? 'info' : 'success'}`}>{r.type}</span>
                  {r.isActive ? <span style={{ color:'var(--success)', fontSize:'0.72rem', fontWeight:700 }}>ACTIVE</span> : <span style={{ color:'var(--text-3)', fontSize:'0.72rem' }}>INACTIVE</span>}
                </div>
              </div>
              <div style={{ display:'flex', gap:'1.25rem', fontSize:'0.82rem', color:'var(--text-2)' }}>
                <span>🚌 {r.assignedBuses?.length || 0} buses</span>
                <span>⏱ Every {r.frequency} min</span>
                <span>💰 ₹{r.fare}</span>
                <span>🕐 {r.firstDeparture} – {r.lastDeparture}</span>
              </div>
              {r.stops?.length > 0 && (
                <div style={{ marginTop:'0.5rem', display:'flex', gap:'0.3rem', flexWrap:'wrap' }}>
                  {r.stops.slice(0,5).map((s,i) => (
                    <span key={i} style={{ fontSize:'0.68rem', padding:'2px 7px', background:'var(--bg-surface)', borderRadius:20, color:'var(--text-2)', border:'1px solid var(--border)' }}>{s.name}</span>
                  ))}
                  {r.stops.length > 5 && <span style={{ fontSize:'0.68rem', color:'var(--text-3)' }}>+{r.stops.length-5} more</span>}
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {selected ? (
            <>
              <div className="card">
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.75rem' }}>
                  <span style={{ fontWeight:700, fontFamily:'var(--font-display)' }}>{selected.name}</span>
                  <button style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-2)' }} onClick={() => setSelected(null)}>✕</button>
                </div>
                {[['Route ID', selected.routeId], ['Type', selected.type], ['Stops', selected.stops?.length], ['Distance', `${selected.totalDistance||'—'} km`], ['Duration', `${selected.estimatedDuration||'—'} min`], ['Frequency', `Every ${selected.frequency} min`], ['First Bus', selected.firstDeparture], ['Last Bus', selected.lastDeparture], ['Fare', `₹${selected.fare}`], ['Buses Assigned', selected.assignedBuses?.length||0]].map(([l,v]) => (
                  <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'0.3rem 0', borderBottom:'1px solid var(--border)', fontSize:'0.82rem' }}>
                    <span style={{ color:'var(--text-2)' }}>{l}</span><span style={{ fontWeight:600 }}>{v}</span>
                  </div>
                ))}
              </div>
              <div className="card" style={{ padding:0, overflow:'hidden' }}>
                <div className="card-header">Route Map</div>
                <LeafletMap
                  center={selected.stops?.[0]?.coordinates ? [selected.stops[0].coordinates.lat, selected.stops[0].coordinates.lng] : [17.385, 78.4867]}
                  zoom={13} height="260px"
                />
              </div>
            </>
          ) : (
            <div className="card" style={{ textAlign:'center', color:'var(--text-2)' }}>
              <div style={{ fontSize:'2rem', opacity:0.4, marginBottom:'0.5rem' }}>🗺️</div>
              <p style={{ fontSize:'0.82rem' }}>Select a route to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
