/* eslint-disable no-unused-vars */
// frontend/src/pages/citizen/CitizenTickets.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { fmtDate, fmtDateTime } from '../../utils/helpers';

const STEPS = ['Route', 'Journey', 'Passenger', 'Confirm'];

export default function CitizenTickets() {
  const [tab, setTab]       = useState('book');
  const [routes, setRoutes] = useState([]);
  const [myTickets, setMyTickets] = useState([]);
  const [step, setStep]     = useState(0);
  const [form, setForm]     = useState({ routeId:'', from:'', to:'', journeyDate:'', departureTime:'', seatNumber:'A1', seatType:'window', passengerName:'', passengerPhone:'' });
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const set = (k,v) => setForm(p => ({ ...p, [k]:v }));

  useEffect(() => {
    api.get('/buses/routes').then(r => setRoutes(r.data.data || [])).catch(() => {});
    api.get('/tickets/my').then(r => setMyTickets(r.data.data || [])).catch(() => {});
  }, []);

  const loadSchedule = async (routeId) => {
    if (!routeId) return;
    setLoading(true);
    try { const { data } = await api.get(`/buses/routes/${routeId}/schedule`); setSchedule(data.data?.schedule || []); }
    catch (_) {} finally { setLoading(false); }
  };

  const handleBook = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post('/tickets', form);
      toast.success('🎫 Ticket booked successfully!');
      setMyTickets(prev => [data.data, ...prev]);
      setTab('my');
      setStep(0);
      setForm({ routeId:'', from:'', to:'', journeyDate:'', departureTime:'', seatNumber:'A1', seatType:'window', passengerName:'', passengerPhone:'' });
    } catch (err) { toast.error(err.response?.data?.error || 'Booking failed'); }
    finally { setSubmitting(false); }
  };

  const cancelTicket = async (id) => {
    try {
      await api.put(`/tickets/${id}/cancel`);
      toast.success('Ticket cancelled');
      setMyTickets(prev => prev.map(t => t.id===id ? { ...t, status:'CANCELLED', refundStatus:'pending' } : t));
    } catch (err) { toast.error(err.response?.data?.error || 'Cancel failed'); }
  };

  const selectedRoute = routes.find(r => r.id === form.routeId);
  const stops = selectedRoute?.stops?.map(s => s.name) || [];

  const seats = Array.from({ length: 30 }, (_, i) => {
    const row = String.fromCharCode(65 + Math.floor(i/5));
    const col = (i%5) + 1;
    const id = `${row}${col}`;
    const taken = Math.random() > 0.6;
    return { id, taken };
  });

  const STATUS_COLORS = { ACTIVE:'var(--success)', USED:'var(--text-3)', CANCELLED:'var(--danger)', EXPIRED:'var(--text-3)' };
  const ticketsByTab = (t) => ({ active: myTickets.filter(x=>x.status==='ACTIVE'), past: myTickets.filter(x=>['USED','EXPIRED'].includes(x.status)), cancelled: myTickets.filter(x=>x.status==='CANCELLED') })[t] || [];

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🎫 Ticket Booking</h1><p className="page-sub">Book bus and metro tickets instantly</p></div>
        <div style={{ display:'flex', gap:'0.4rem' }}>
          {['book','my'].map(t => <button key={t} className={`btn btn-sm ${tab===t?'btn-primary':'btn-ghost'}`} onClick={() => setTab(t)}>{t==='book'?'🎫 Book Ticket':'📋 My Tickets'}</button>)}
        </div>
      </div>

      {tab === 'book' ? (
        <div style={{ maxWidth:640, margin:'0 auto' }}>
          <div style={{ display:'flex', alignItems:'center', marginBottom:'1.5rem' }}>
            {STEPS.map((s,i) => (
              <React.Fragment key={s}>
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                  <div style={{ width:32, height:32, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.82rem', background: i<=step?'var(--primary)':'var(--bg-surface)', color: i<=step?'#070b14':'var(--text-3)', transition:'all 0.3s' }}>{i+1}</div>
                  <span style={{ fontSize:'0.7rem', color:i===step?'var(--primary)':'var(--text-3)', fontWeight:i===step?700:400 }}>{s}</span>
                </div>
                {i < STEPS.length-1 && <div style={{ flex:1, height:2, background:i<step?'var(--primary)':'var(--border)', margin:'0 0.5rem', marginBottom:18, transition:'background 0.3s' }} />}
              </React.Fragment>
            ))}
          </div>

          <div className="card" style={{ padding:'1.5rem' }}>
            {step === 0 && (
              <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                <div><label>Select Route</label>
                  <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem', marginTop:6 }}>
                    {routes.map(r => (
                      <button type="button" key={r.id} onClick={() => { set('routeId', r.id); loadSchedule(r.id); set('from',''); set('to',''); }}
                        style={{ padding:'0.75rem', borderRadius:10, border:`2px solid ${form.routeId===r.id?'var(--primary)':'var(--border)'}`, background:form.routeId===r.id?'var(--primary-dim)':'var(--bg-surface)', cursor:'pointer', textAlign:'left', transition:'all 0.15s' }}>
                        <div style={{ fontWeight:700, fontSize:'0.875rem', color:form.routeId===r.id?'var(--primary)':'var(--text-1)' }}>{r.name}</div>
                        <div style={{ fontSize:'0.75rem', color:'var(--text-2)', marginTop:2 }}>{r.stops?.length} stops · Every {r.frequency} min · ₹{r.fare}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <button className="btn btn-primary" disabled={!form.routeId} onClick={() => setStep(1)} style={{ justifyContent:'center' }}>Next →</button>
              </div>
            )}

            {step === 1 && (
              <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                <div><label>From</label>
                  <select className="input" value={form.from} onChange={e => set('from', e.target.value)} required>
                    <option value="">Select boarding stop…</option>
                    {stops.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div><label>To</label>
                  <select className="input" value={form.to} onChange={e => set('to', e.target.value)} required>
                    <option value="">Select destination stop…</option>
                    {stops.filter(s => s !== form.from).map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div><label>Journey Date</label>
                  <input className="input" type="date" value={form.journeyDate} min={new Date().toISOString().split('T')[0]} onChange={e => set('journeyDate', e.target.value)} required />
                </div>
                <div><label>Departure Time</label>
                  {loading ? <div className="skeleton" style={{ height:38, borderRadius:8 }} /> : (
                    <select className="input" value={form.departureTime} onChange={e => set('departureTime', e.target.value)} required>
                      <option value="">Select time…</option>
                      {schedule.map(s => <option key={s.departureTime} value={s.departureTime}>{s.departureTime} — {s.status==='delayed'?`⚠️ +${s.delay} min delay`:'✅ On time'}</option>)}
                    </select>
                  )}
                </div>
                <div style={{ display:'flex', gap:'0.5rem' }}>
                  <button className="btn btn-ghost" onClick={() => setStep(0)} style={{ flex:1, justifyContent:'center' }}>← Back</button>
                  <button className="btn btn-primary" disabled={!form.from||!form.to||!form.journeyDate||!form.departureTime} onClick={() => setStep(2)} style={{ flex:1, justifyContent:'center' }}>Next →</button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                <div><label>Seat Number</label>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:'0.35rem', marginTop:6 }}>
                    {seats.map(s => (
                      <button type="button" key={s.id} disabled={s.taken} onClick={() => set('seatNumber', s.id)}
                        style={{ padding:'0.4rem', borderRadius:7, border:`2px solid ${s.taken?'transparent':form.seatNumber===s.id?'var(--primary)':'var(--border)'}`, background: s.taken?'var(--bg-hover)':form.seatNumber===s.id?'var(--primary-dim)':'var(--bg-surface)', cursor:s.taken?'not-allowed':'pointer', fontSize:'0.72rem', fontWeight:600, color:s.taken?'var(--text-3)':form.seatNumber===s.id?'var(--primary)':'var(--text-1)', opacity:s.taken?0.5:1 }}>
                        {s.id}
                      </button>
                    ))}
                  </div>
                  <div style={{ display:'flex', gap:'0.75rem', marginTop:8, fontSize:'0.72rem', color:'var(--text-2)' }}>
                    <span>🟦 Available</span><span>⬛ Taken</span><span style={{ color:'var(--primary)' }}>🟩 Selected</span>
                  </div>
                </div>
                <div><label>Passenger Name</label><input className="input" placeholder="Full name" value={form.passengerName} onChange={e => set('passengerName', e.target.value)} required /></div>
                <div><label>Phone</label><input className="input" placeholder="9876543210" value={form.passengerPhone} onChange={e => set('passengerPhone', e.target.value)} /></div>
                <div style={{ display:'flex', gap:'0.5rem' }}>
                  <button className="btn btn-ghost" onClick={() => setStep(1)} style={{ flex:1, justifyContent:'center' }}>← Back</button>
                  <button className="btn btn-primary" disabled={!form.passengerName||!form.seatNumber} onClick={() => setStep(3)} style={{ flex:1, justifyContent:'center' }}>Next →</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                <div style={{ fontWeight:700, fontSize:'0.95rem', marginBottom:4 }}>Booking Summary</div>
                {[
                  ['Route', selectedRoute?.name],
                  ['From → To', `${form.from} → ${form.to}`],
                  ['Date', fmtDate(form.journeyDate)],
                  ['Time', form.departureTime],
                  ['Seat', form.seatNumber],
                  ['Passenger', form.passengerName],
                  ['Fare', `₹${selectedRoute?.fare || 20}`],
                ].map(([l,v]) => (
                  <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'0.35rem 0', borderBottom:'1px solid var(--border)', fontSize:'0.855rem' }}>
                    <span style={{ color:'var(--text-2)' }}>{l}</span>
                    <span style={{ fontWeight:600 }}>{v}</span>
                  </div>
                ))}
                <div style={{ display:'flex', gap:'0.5rem', marginTop:4 }}>
                  <button className="btn btn-ghost" onClick={() => setStep(2)} style={{ flex:1, justifyContent:'center' }}>← Back</button>
                  <button className="btn btn-success" onClick={handleBook} disabled={submitting} style={{ flex:1, justifyContent:'center' }}>
                    {submitting ? <><span className="spinner" style={{ width:15, height:15, borderWidth:2 }} /> Booking…</> : '🎫 Confirm & Book'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div>
          <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1rem' }}>
            {['active','past','cancelled'].map(t => (
              <button key={t} className="btn btn-ghost btn-sm" onClick={() => {}} style={{ textTransform:'capitalize' }}>
                {t} ({ticketsByTab(t).length})
              </button>
            ))}
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
            {myTickets.length === 0 ? <div className="card empty-state"><div className="icon">🎫</div><p>No tickets yet</p></div>
            : myTickets.map(t => (
              <div key={t.id} className="card">
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.5rem' }}>
                  <div>
                    <div style={{ fontWeight:700 }}>{t.fromLocation} → {t.toLocation}</div>
                    <div style={{ fontSize:'0.78rem', color:'var(--text-2)', marginTop:2 }}>
                      {fmtDate(t.journeyDate)} at {t.departureTime} · Seat {t.seatNumber}
                    </div>
                    <div style={{ fontFamily:'var(--font-mono)', fontSize:'0.75rem', color:'var(--text-3)', marginTop:2 }}>{t.ticketId}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <span style={{ color:STATUS_COLORS[t.status], fontWeight:700, fontSize:'0.75rem', textTransform:'uppercase' }}>{t.status}</span>
                    <div style={{ fontWeight:800, color:'var(--primary)', fontFamily:'var(--font-mono)', marginTop:2 }}>₹{t.fare}</div>
                  </div>
                </div>
                {t.status === 'ACTIVE' && (
                  <button className="btn btn-danger btn-sm" onClick={() => cancelTicket(t.id)}>Cancel Ticket</button>
                )}
                {t.refundStatus === 'pending' && (
                  <div style={{ fontSize:'0.75rem', color:'var(--warning)', marginTop:4 }}>⏳ Refund pending</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}