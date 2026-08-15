// frontend/src/pages/emergency/EmergencyHospitals.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LeafletMap from '../../components/common/LeafletMap';

const ER_COLORS = { open:'var(--success)', busy:'var(--warning)', diverting:'var(--danger)' };
// Backend Hospital.erStatus enum serializes as e.g. "OPEN" — normalize to lowercase
// so this matches regardless of casing (and still works with the offline fallback data below).
const erStatusOf = (h) => (h.erStatus || '').toLowerCase();

export default function EmergencyHospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/emergency/hospitals').then(r => setHospitals(r.data.data || [])).catch(() => setHospitals([
      { name:'Yashoda Hospital Hitech City', distance:1.2, erStatus:'open', availableBeds:12, traumaCapability:true, address:'Hitech City', phone:'040-44567890', coordinates:{ lat:17.4495, lng:78.3765 } },
      { name:'Apollo Hospitals Jubilee Hills', distance:3.4, erStatus:'busy', availableBeds:5, traumaCapability:true, address:'Jubilee Hills', phone:'040-23607777', coordinates:{ lat:17.4312, lng:78.4074 } },
      { name:'Care Hospitals Banjara Hills', distance:4.1, erStatus:'open', availableBeds:18, traumaCapability:false, address:'Banjara Hills', phone:'040-30414141', coordinates:{ lat:17.4105, lng:78.4476 } },
      { name:'Maxcure Hospital Madhapur', distance:2.8, erStatus:'open', availableBeds:8, traumaCapability:true, address:'Madhapur', phone:'040-44442222', coordinates:{ lat:17.4467, lng:78.3911 } },
    ])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-block"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🏥 Hospital Integration</h1><p className="page-sub">{hospitals.filter(h=>erStatusOf(h)==='open').length} hospitals accepting ER patients</p></div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:'1.1rem' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
          {hospitals.map((h, i) => (
            <div key={i} className="card" style={{ borderLeft:`4px solid ${ER_COLORS[erStatusOf(h)]||'var(--border)'}` }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.5rem' }}>
                <div>
                  <div style={{ fontWeight:700, fontSize:'0.95rem' }}>{h.name}</div>
                  <div style={{ fontSize:'0.78rem', color:'var(--text-2)', marginTop:2 }}>📍 {h.address} · {h.distance} km away</div>
                </div>
                <span style={{ color:ER_COLORS[erStatusOf(h)]||'var(--text-2)', fontWeight:700, fontSize:'0.75rem', textTransform:'uppercase', padding:'2px 9px', borderRadius:20, background:`${ER_COLORS[erStatusOf(h)]}18` }}>
                  {erStatusOf(h) === 'open' ? '✅ OPEN' : erStatusOf(h) === 'busy' ? '⚠️ BUSY' : '🔴 DIVERTING'}
                </span>
              </div>
              <div style={{ display:'flex', gap:'1.25rem', fontSize:'0.82rem' }}>
                <span>🛏 <b>{h.availableBeds}</b> beds available</span>
                <span style={{ color: h.traumaCapability ? 'var(--success)' : 'var(--text-3)' }}>{h.traumaCapability ? '✅ Trauma Center' : '— No Trauma'}</span>
                <span>📞 {h.phone}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div className="card-header">Hospital Locations</div>
          <LeafletMap
            center={[17.4, 78.43]}
            zoom={12}
            height="420px"
          />
        </div>
      </div>
    </div>
  );
}
