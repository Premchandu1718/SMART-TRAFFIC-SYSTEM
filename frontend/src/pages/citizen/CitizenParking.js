// frontend/src/pages/citizen/CitizenParking.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { fmtDateTime } from '../../utils/helpers';

export default function CitizenParking() {
  const [lots, setLots] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('find');
  const [selected, setSelected] = useState(null);
  const [duration, setDuration] = useState(2);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/parking'), api.get('/parking/my-bookings')])
      .then(([p, b]) => { setLots(p.data.data || []); setMyBookings(b.data.data || []); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const bookSlot = async () => {
    if (!selected) return;
    setBooking(true);
    try {
      const { data } = await api.post('/parking/book', { parkingId: selected.parkingId, duration });
      toast.success(`Booked! Slot ${data.data.slotNumber} — Booking ID: ${data.data.bookingId}`);
      setMyBookings(prev => [data.data, ...prev]);
      setSelected(null);
      setTab('bookings');
      const updated = await api.get('/parking');
      setLots(updated.data.data || []);
    } catch (err) { toast.error(err.response?.data?.error || 'Booking failed'); }
    finally { setBooking(false); }
  };

  const statusColor = (s) => ({ open:'var(--success)', filling_fast:'var(--warning)', full:'var(--danger)', closed:'var(--text-3)' }[s] || 'var(--text-2)');

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🅿️ Parking</h1><p className="page-sub">Find and book parking slots across Hyderabad</p></div>
        <div style={{ display:'flex', gap:'0.4rem' }}>
          {['find','bookings'].map(t => <button key={t} className={`btn btn-sm ${tab===t?'btn-primary':'btn-ghost'}`} onClick={() => setTab(t)}>{t==='find'?'🔍 Find Parking':'📋 My Bookings'}</button>)}
        </div>
      </div>

      {tab === 'find' ? (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:'1.1rem' }}>
          <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            {loading ? Array.from({length:4}).map((_,i)=><div key={i} className="skeleton" style={{height:120,borderRadius:12}} />) :
            lots.map(lot => (
              <div key={lot.parkingId} className="card" style={{ cursor:'pointer', borderColor: selected?.parkingId===lot.parkingId ? 'var(--primary)' : 'var(--border)', transition:'all 0.15s' }}
                onClick={() => setSelected(selected?.parkingId===lot.parkingId ? null : lot)}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.6rem' }}>
                  <div>
                    <div style={{ fontWeight:700, fontSize:'0.95rem' }}>{lot.name}</div>
                    <div style={{ fontSize:'0.78rem', color:'var(--text-2)', marginTop:2 }}>📍 {lot.address}</div>
                  </div>
                  <span style={{ color:statusColor(lot.status), fontWeight:700, fontSize:'0.75rem', textTransform:'uppercase' }}>{lot.status}</span>
                </div>
                <div style={{ display:'flex', gap:'1.25rem', fontSize:'0.82rem' }}>
                  <span>🚗 <b>{lot.capacityAvailable}</b>/{lot.capacityTotal} available</span>
                  <span>💰 ₹{lot.hourlyRate}/hr</span>
                  <span style={{ color:'var(--text-2)' }}>{lot.type?.replace(/_/g,' ')}</span>
                </div>
                <div style={{ marginTop:'0.6rem', height:8, borderRadius:4, background:'var(--bg-surface)' }}>
                  <div style={{ height:'100%', width:`${lot.occupancyPercent}%`, background: lot.occupancyPercent>=90?'var(--danger)':lot.occupancyPercent>=70?'var(--warning)':'var(--success)', borderRadius:4, transition:'width 0.5s' }} />
                </div>
                <div style={{ fontSize:'0.72rem', color:'var(--text-3)', marginTop:3 }}>{lot.occupancyPercent}% occupied</div>
              </div>
            ))}
          </div>

          {/* Booking panel */}
          {selected ? (
            <div className="card" style={{ position:'sticky', top:'calc(var(--topbar) + 1rem)', alignSelf:'flex-start' }}>
              <div style={{ fontWeight:700, fontSize:'1rem', marginBottom:'0.75rem', fontFamily:'var(--font-display)' }}>Book a Slot</div>
              <div style={{ fontSize:'0.875rem', fontWeight:600, marginBottom:4 }}>{selected.name}</div>
              <div style={{ fontSize:'0.78rem', color:'var(--text-2)', marginBottom:'1rem' }}>{selected.address}</div>
              {[['Available', `${selected.capacityAvailable} slots`], ['Rate', `₹${selected.hourlyRate}/hr`], ['Type', selected.type?.replace(/_/g,' ')], ['EV Charging', selected.evCharging?'✅':'❌'], ['CCTV', selected.cctv?'✅':'❌']].map(([l,v])=>(
                <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'0.3rem 0', borderBottom:'1px solid var(--border)', fontSize:'0.82rem' }}>
                  <span style={{ color:'var(--text-2)' }}>{l}</span><span style={{ fontWeight:600 }}>{v}</span>
                </div>
              ))}
              <div style={{ marginTop:'1rem' }}>
                <label>Duration (hours)</label>
                <input className="input" type="number" min={1} max={24} value={duration} onChange={e => setDuration(+e.target.value)} />
              </div>
              <div style={{ padding:'0.6rem', background:'var(--bg-surface)', borderRadius:8, margin:'0.75rem 0', fontSize:'0.875rem', display:'flex', justifyContent:'space-between' }}>
                <span>Total Cost</span>
                <span style={{ fontWeight:800, color:'var(--primary)', fontFamily:'var(--font-mono)' }}>₹{selected.hourlyRate * duration}</span>
              </div>
              <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }} onClick={bookSlot} disabled={booking || selected.capacityAvailable === 0}>
                {booking ? <><span className="spinner" style={{ width:15, height:15, borderWidth:2 }} /> Booking…</> : selected.capacityAvailable===0 ? 'No Slots Available' : '✅ Confirm Booking'}
              </button>
            </div>
          ) : (
            <div className="card" style={{ textAlign:'center', color:'var(--text-2)' }}>
              <div style={{ fontSize:'2.5rem', marginBottom:'0.75rem', opacity:0.4 }}>🅿️</div>
              <p>Click a parking lot to book a slot</p>
            </div>
          )}
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
          {myBookings.length === 0 ? (
            <div className="card empty-state"><div className="icon">🅿️</div><p>No parking bookings yet</p></div>
          ) : myBookings.map((b, i) => (
            <div key={b.bookingId || i} className="card">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div>
                  <div style={{ fontWeight:700 }}>{b.parkingName} — Slot <span style={{ color:'var(--primary)', fontFamily:'var(--font-mono)' }}>{b.slotNumber}</span></div>
                  <div style={{ fontSize:'0.78rem', color:'var(--text-2)', marginTop:2 }}>ID: {b.bookingId}</div>
                  <div style={{ fontSize:'0.78rem', color:'var(--text-2)' }}>📅 {fmtDateTime(b.from)} → {fmtDateTime(b.to)}</div>
                </div>
                <span style={{ color: b.status==='active'?'var(--success)':'var(--text-3)', fontWeight:700, fontSize:'0.75rem', textTransform:'uppercase' }}>{b.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
