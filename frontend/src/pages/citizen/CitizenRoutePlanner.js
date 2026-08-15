// frontend/src/pages/citizen/CitizenRoutePlanner.js
import React, { useState, useCallback } from 'react';
import LeafletMap from '../../components/common/LeafletMap';
import { useSocket } from '../../contexts/SocketContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const HYDERABAD_PLACES = [
  { name:'Hitech City', lat:17.4504, lng:78.3808 },
  { name:'Ameerpet', lat:17.4338, lng:78.4476 },
  { name:'MGBS', lat:17.3840, lng:78.4754 },
  { name:'Secunderabad', lat:17.4344, lng:78.5013 },
  { name:'Gachibowli', lat:17.4401, lng:78.3489 },
  { name:'Banjara Hills', lat:17.4156, lng:78.4480 },
  { name:'Kukatpally', lat:17.4948, lng:78.3996 },
  { name:'LB Nagar', lat:17.3494, lng:78.5526 },
  { name:'Charminar', lat:17.3616, lng:78.4747 },
  { name:'Shamshabad Airport', lat:17.2403, lng:78.4294 },
];

export default function CitizenRoutePlanner() {
  const { iotData } = useSocket();
  const [origin, setOrigin] = useState(null);
  const [dest, setDest]   = useState(null);
  const [routes, setRoutes]   = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [loading, setLoading] = useState(false);
  const [polyline, setPolyline] = useState(null);

  const planRoute = useCallback(async () => {
    if (!origin || !dest) return toast.error('Select origin and destination');
    setLoading(true);
    try {
      // ✅ OSRM public API — free, no key required
      const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson&alternatives=true`;
      const { data } = await axios.get(url, { timeout: 8000 });

      if (!data.routes?.length) { toast.error('No route found'); return; }

      const congAvg = iotData.length ? Math.round(iotData.reduce((a,d)=>a+(d.metrics?.congestionScore||0),0)/iotData.length) : 30;

      const builtRoutes = data.routes.map((r, i) => ({
        id: i,
        label: i === 0 ? '🏆 Fastest' : i === 1 ? '🌿 Alternate' : '🔀 Scenic',
        distance: (r.distance / 1000).toFixed(1) + ' km',
        duration: Math.round(r.duration / 60) + ' min',
        durationWithTraffic: Math.round((r.duration / 60) * (1 + congAvg / 200)),
        congestion: congAvg > 70 ? 'heavy' : congAvg > 40 ? 'moderate' : 'free',
        coordinates: r.geometry.coordinates,
      }));

      setRoutes(builtRoutes);
      setSelectedRoute(builtRoutes[0]);
      setPolyline(builtRoutes[0].coordinates);
    } catch (err) {
      toast.error('Routing service unavailable. Check your internet connection.');
    } finally { setLoading(false); }
  }, [origin, dest, iotData]);

  const selectRoute = (r) => { setSelectedRoute(r); setPolyline(r.coordinates); };

  const CONG_COLORS = { free:'var(--success)', moderate:'var(--warning)', heavy:'var(--danger)' };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">🧭 Route Planner</h1>
          <p className="page-sub">Real road routing powered by OpenStreetMap + OSRM</p>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'320px 1fr', gap:'1.1rem' }}>
        {/* Controls */}
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div className="card">
            <div style={{ fontWeight:700, fontSize:'0.875rem', marginBottom:'0.75rem', fontFamily:'var(--font-display)' }}>Plan Your Route</div>
            <div style={{ marginBottom:'0.85rem' }}>
              <label>📍 Origin</label>
              <select className="input" value={origin?.name || ''} onChange={e => setOrigin(HYDERABAD_PLACES.find(p => p.name === e.target.value) || null)}>
                <option value="">Select origin…</option>
                {HYDERABAD_PLACES.map(p => <option key={p.name}>{p.name}</option>)}
              </select>
            </div>
            <div style={{ marginBottom:'1rem' }}>
              <label>🏁 Destination</label>
              <select className="input" value={dest?.name || ''} onChange={e => setDest(HYDERABAD_PLACES.find(p => p.name === e.target.value) || null)}>
                <option value="">Select destination…</option>
                {HYDERABAD_PLACES.map(p => <option key={p.name}>{p.name}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }} onClick={planRoute} disabled={loading || !origin || !dest}>
              {loading ? <><span className="spinner" style={{ width:15, height:15, borderWidth:2 }} /> Finding routes…</> : '🧭 Get Directions'}
            </button>
          </div>

          {/* Route options */}
          {routes.length > 0 && (
            <div className="card" style={{ padding:0 }}>
              <div className="card-header">Route Options</div>
              {routes.map(r => (
                <div key={r.id} onClick={() => selectRoute(r)}
                  style={{ padding:'0.85rem 1rem', borderBottom:'1px solid var(--border)', cursor:'pointer', background: selectedRoute?.id === r.id ? 'var(--bg-hover)' : 'transparent', borderLeft: selectedRoute?.id === r.id ? '3px solid var(--primary)' : '3px solid transparent', transition:'all 0.15s' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:4 }}>
                    <span style={{ fontWeight:700, fontSize:'0.875rem' }}>{r.label}</span>
                    <span className={`badge badge-${r.congestion}`}>{r.congestion}</span>
                  </div>
                  <div style={{ display:'flex', gap:'1rem', fontSize:'0.8rem', color:'var(--text-2)' }}>
                    <span>📏 {r.distance}</span>
                    <span>⏱ {r.durationWithTraffic} min</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Selected route detail */}
          {selectedRoute && (
            <div className="card" style={{ borderColor:'var(--primary-border)' }}>
              <div style={{ fontWeight:700, fontSize:'0.875rem', marginBottom:'0.75rem' }}>Route Details</div>
              {[
                ['Distance', selectedRoute.distance],
                ['ETA (no traffic)', selectedRoute.duration + ' min'],
                ['ETA (with traffic)', selectedRoute.durationWithTraffic + ' min'],
                ['Traffic', <span key="t" style={{ color: CONG_COLORS[selectedRoute.congestion], fontWeight:700, textTransform:'capitalize' }}>{selectedRoute.congestion}</span>],
              ].map(([l,v]) => (
                <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'0.35rem 0', borderBottom:'1px solid var(--border)', fontSize:'0.82rem' }}>
                  <span style={{ color:'var(--text-2)' }}>{l}</span>
                  <span style={{ fontWeight:600 }}>{v}</span>
                </div>
              ))}
              <button className="btn btn-success" style={{ width:'100%', justifyContent:'center', marginTop:'0.75rem' }}>
                ▶ Start Navigation
              </button>
            </div>
          )}
        </div>

        {/* Map */}
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div className="card-header">
            Route Map
            {origin && dest && <span style={{ color:'var(--text-2)', fontWeight:400 }}>{origin.name} → {dest.name}</span>}
          </div>
          <LeafletMap sensors={iotData} routePolyline={polyline} height="540px"
            center={origin ? [origin.lat, origin.lng] : [17.385, 78.4867]} zoom={12} />
        </div>
      </div>
    </div>
  );
}
