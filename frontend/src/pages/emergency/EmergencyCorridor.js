// frontend/src/pages/emergency/EmergencyCorridor.js
import React, { useState } from 'react';
import { useVehicles } from '../../contexts/VehicleContext';
import { useSocket } from '../../contexts/SocketContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LeafletMap from '../../components/common/LeafletMap';

const QUICK_DEST = [
  { name:'Yashoda Hospital Hitech City', lat:17.4495, lng:78.3765 },
  { name:'Apollo Hospitals Jubilee Hills', lat:17.4312, lng:78.4074 },
  { name:'Care Hospitals Banjara Hills', lat:17.4105, lng:78.4476 },
  { name:'Secunderabad Station', lat:17.4344, lng:78.5013 },
  { name:'MGBS', lat:17.3840, lng:78.4754 },
];

export default function EmergencyCorridor() {
  const { vehicles, fetchVehicles } = useVehicles();
  const { vehicles: liveVehicles, liveEvents } = useSocket();
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [destination, setDestination] = useState(null);
  const [activating, setActivating] = useState(false);

  const liveList = vehicles.map(v => {
    const live = liveVehicles[v.vehicleId];
    return live ? { ...v, currentLocation:{ ...v.currentLocation, coordinates:{ lat:live.lat, lng:live.lng } }, speed:live.speed } : v;
  });

  const activeCorridor = liveList.find(v => v.greenCorridor?.isActive);
  const activeEvents = liveEvents.filter(e => e.type === 'green_corridor');

  const activate = async () => {
    if (!selectedVehicle || !destination) return toast.error('Select vehicle and destination');
    setActivating(true);
    try {
      await api.post('/emergency/green-corridor', { vehicleId: selectedVehicle, destination: { coordinates: destination, address: destination.name || 'Destination' } });
      toast.success('🟢 Green Corridor ACTIVATED — all signals cleared!');
      fetchVehicles();
    } catch (err) { toast.error(err.response?.data?.error || 'Activation failed'); }
    finally { setActivating(false); }
  };

  const deactivate = async (vehicleId) => {
    try { await api.delete(`/emergency/green-corridor/${vehicleId}`); toast.success('Green corridor deactivated'); fetchVehicles(); }
    catch (_) { toast.error('Deactivation failed'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🟢 Green Corridor</h1><p className="page-sub">Emergency vehicle priority routing — clear all signals along route</p></div>
      </div>

      {activeCorridor && (
        <div style={{ background:'rgba(16,185,129,0.12)', border:'2px solid rgba(16,185,129,0.4)', borderRadius:'var(--radius-lg)', padding:'1rem 1.25rem', marginBottom:'0.75rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <div style={{ fontWeight:700, color:'var(--success)', fontSize:'1rem' }}>🟢 GREEN CORRIDOR ACTIVE</div>
            <div style={{ fontSize:'0.82rem', color:'var(--text-2)', marginTop:2 }}>
              {activeCorridor.callSign} · All signals along route set to GREEN
            </div>
          </div>
          <button className="btn btn-danger btn-sm" onClick={() => deactivate(activeCorridor.vehicleId)}>Deactivate</button>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'340px 1fr', gap:'1.1rem' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div className="card">
            <div style={{ fontWeight:700, fontFamily:'var(--font-display)', marginBottom:'1rem' }}>Activate Green Corridor</div>

            <div style={{ marginBottom:'0.85rem' }}>
              <label>Emergency Vehicle</label>
              <select className="input" value={selectedVehicle} onChange={e=>setSelectedVehicle(e.target.value)}>
                <option value="">Select vehicle…</option>
                {liveList.filter(v=>['available','dispatched','en_route'].includes(v.status)).map(v => (
                  <option key={v.vehicleId} value={v.vehicleId}>{v.callSign} ({v.type?.replace(/_/g,' ')}) — {v.status}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom:'1rem' }}>
              <label>Destination</label>
              <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem', marginTop:6 }}>
                {QUICK_DEST.map(d => (
                  <button type="button" key={d.name} onClick={() => setDestination(d)}
                    style={{ padding:'0.5rem 0.75rem', borderRadius:9, border:`1px solid ${destination?.name===d.name?'var(--primary)':'var(--border)'}`, background:destination?.name===d.name?'var(--primary-dim)':'var(--bg-surface)', cursor:'pointer', textAlign:'left', fontSize:'0.82rem', color:destination?.name===d.name?'var(--primary)':'var(--text-1)', transition:'all 0.15s' }}>
                    📍 {d.name}
                  </button>
                ))}
              </div>
            </div>

            <button className="btn btn-success" style={{ width:'100%', justifyContent:'center', padding:'0.85rem', fontSize:'0.95rem' }}
              onClick={activate} disabled={activating || !selectedVehicle || !destination || !!activeCorridor}>
              {activating ? <><span className="spinner" style={{ width:16, height:16, borderWidth:2 }} /> Activating…</> :
                activeCorridor ? '🟢 Corridor Already Active' : '🟢 Activate Green Corridor'}
            </button>
          </div>

          {/* History */}
          {activeEvents.length > 0 && (
            <div className="card" style={{ padding:0 }}>
              <div className="card-header">Corridor History</div>
              {activeEvents.slice(0,5).map(e => (
                <div key={e.id} style={{ padding:'0.6rem 1rem', borderBottom:'1px solid var(--border)', fontSize:'0.78rem' }}>
                  <div style={{ color:'var(--success)', fontWeight:700 }}>🟢 {e.data?.callSign}</div>
                  <div style={{ color:'var(--text-2)', marginTop:1 }}>→ {e.data?.destination?.address||'Unknown'}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div className="card-header">
            Route Map
            {activeCorridor && <span style={{ color:'var(--success)', fontWeight:700, fontSize:'0.78rem' }}>● CORRIDOR ACTIVE</span>}
          </div>
          <LeafletMap vehicles={liveList} height="480px" zoom={12} />
        </div>
      </div>
    </div>
  );
}
