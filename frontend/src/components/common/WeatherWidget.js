// frontend/src/components/common/WeatherWidget.js
import React, { useEffect, useState } from 'react';
import api from '../../services/api';

// WeatherResponse from the backend only carries { condition, temperature, humidity,
// windSpeed, visibility, description } — no city name, icon URL, or traffic-impact
// block, so those are derived client-side instead of assumed from the API response.
const CONDITION_ICONS = { clear:'☀️', sunny:'☀️', clouds:'☁️', cloudy:'☁️', overcast:'☁️', rain:'🌧️', drizzle:'🌦️', thunderstorm:'⛈️', snow:'❄️', mist:'🌫️', fog:'🌫️', haze:'🌫️' };
const iconFor = (condition) => CONDITION_ICONS[(condition || '').toLowerCase()] || '🌤️';

// Simple local heuristic for how the current conditions might affect traffic —
// the backend doesn't return this, so it's derived from what it does return.
const trafficImpactFor = (w) => {
  const c = (w.condition || '').toLowerCase();
  if (c.includes('thunderstorm')) return { level:'severe', message:'Heavy rain and lightning — expect major delays' };
  if (c.includes('rain') || c.includes('snow')) return { level:'high', message:'Wet roads — drive with caution, expect delays' };
  if (w.visibility != null && w.visibility < 3) return { level:'high', message:'Low visibility — reduced speeds expected' };
  if (c.includes('mist') || c.includes('fog') || c.includes('haze')) return { level:'moderate', message:'Reduced visibility on some routes' };
  return { level:'none', message:'Normal conditions' };
};

export default function WeatherWidget({ compact = false }) {
  const [w, setW] = useState(null);
  useEffect(() => {
    api.get('/weather?lat=17.385&lng=78.4867').then(r => setW(r.data.data)).catch(() => setW({ temperature:32, humidity:65, windSpeed:15, condition:'Clear' }));
  }, []);
  if (!w) return <div className="skeleton" style={{ height:compact?30:120, borderRadius:10 }} />;
  const impactColors = { none:'var(--success)', moderate:'var(--warning)', high:'var(--c-heavy)', severe:'var(--danger)' };
  const impact = trafficImpactFor(w);
  const ic = impactColors[impact.level] || 'var(--success)';
  if (compact) return (
    <div style={{ display:'flex', alignItems:'center', gap:5 }}>
      <span style={{ fontSize:20, lineHeight:1 }}>{iconFor(w.condition)}</span>
      <span style={{ fontFamily:'var(--font-mono)', fontWeight:700 }}>{w.temperature}°C</span>
      <span style={{ color:'var(--text-2)', fontSize:'0.78rem' }}>{w.condition}</span>
    </div>
  );
  return (
    <div className="card">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.75rem' }}>
        <div>
          <p style={{ fontSize:'0.72rem', color:'var(--text-2)', fontWeight:700, marginBottom:2 }}>📍 Hyderabad</p>
          <div style={{ display:'flex', alignItems:'center', gap:4 }}>
            <span style={{ fontSize:'2.2rem', fontWeight:800, fontFamily:'var(--font-mono)' }}>{w.temperature}°</span>
            <span style={{ fontSize:40, lineHeight:1 }}>{iconFor(w.condition)}</span>
          </div>
          <p style={{ fontSize:'0.8rem', color:'var(--text-2)', textTransform:'capitalize' }}>{w.description || w.condition}</p>
        </div>
      </div>
      <div style={{ display:'flex', gap:'0.75rem', marginBottom:'0.75rem' }}>
        {[['💧', `${w.humidity}%`, 'Humidity'], ['💨', `${w.windSpeed} km/h`, 'Wind'], ['👁️', `${w.visibility||10} km`, 'Visibility']].map(([i,v,l]) => (
          <div key={l} style={{ display:'flex', alignItems:'center', gap:5 }}>
            <span>{i}</span>
            <div><div style={{ fontFamily:'var(--font-mono)', fontWeight:700, fontSize:'0.82rem' }}>{v}</div><div style={{ fontSize:'0.68rem', color:'var(--text-3)', textTransform:'uppercase' }}>{l}</div></div>
          </div>
        ))}
      </div>
      <div style={{ padding:'0.5rem 0.65rem', borderRadius:8, border:`1px solid ${ic}30`, background:`${ic}0f`, color:ic }}>
        <div style={{ fontSize:'0.7rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em' }}>Traffic Impact: {impact.level}</div>
        <p style={{ fontSize:'0.75rem', color:'var(--text-2)', marginTop:2 }}>{impact.message}</p>
      </div>
    </div>
  );
}
