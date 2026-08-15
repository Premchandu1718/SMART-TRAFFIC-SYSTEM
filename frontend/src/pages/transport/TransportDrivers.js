/* eslint-disable no-unused-vars */
// frontend/src/pages/transport/TransportDrivers.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { fmtDate } from '../../utils/helpers';

const STATUS_COLORS = { ON_DUTY:'var(--success)', AVAILABLE:'var(--info)', OFF_DUTY:'var(--text-3)', ON_LEAVE:'var(--warning)' };

export default function TransportDrivers() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ driverId:'', name:'', licenseNumber:'', phone:'', email:'' });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/buses/drivers').then(r => setDrivers(Array.isArray(r.data.data) ? r.data.data : [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await api.post('/buses/drivers', form);
      setDrivers(prev => [data.data, ...prev]);
      setShowAdd(false);
      setForm({ driverId:'', name:'', licenseNumber:'', phone:'', email:'' });
      toast.success('Driver added');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/buses/drivers/${id}`, { status });
      setDrivers(prev => prev.map(d => d.id === id ? { ...d, status } : d));
      toast.success('Status updated');
    } catch (_) { toast.error('Update failed'); }
  };

  const flagDriver = async (id, flag) => {
    try {
      await api.put(`/buses/drivers/${id}`, { flaggedForReview: flag });
      setDrivers(prev => prev.map(d => d.id === id ? { ...d, flaggedForReview: flag } : d));
      toast.success(flag ? 'Driver flagged for review' : 'Flag removed');
    } catch (_) { toast.error('Update failed'); }
  };

  const filtered = drivers.filter(d => !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.driverId.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="loading-block"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🧑‍✈️ Driver Management</h1><p className="page-sub">{drivers.filter(d=>d.status==='ON_DUTY').length} on duty · {drivers.length} total</p></div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(s=>!s)}>+ Add Driver</button>
      </div>

      {showAdd && (
        <div className="card">
          <div style={{ fontWeight:700, marginBottom:'0.75rem', fontFamily:'var(--font-display)' }}>Add New Driver</div>
          <form onSubmit={handleAdd} style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:'0.75rem', alignItems:'end' }}>
            {[['driverId','Driver ID','DRV-006'],['name','Full Name','Driver Name'],['licenseNumber','License No.','TS-DL-2024-006'],['phone','Phone','9500001006'],['email','Email','driver@tsrtc.in']].map(([k,l,p]) => (
              <div key={k}><label>{l}</label><input className="input" placeholder={p} value={form[k]} onChange={e=>setForm(pr=>({...pr,[k]:e.target.value}))} required={k!=='email'} /></div>
            ))}
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving} style={{ justifyContent:'center' }}>
              {saving ? <span className="spinner" style={{ width:14, height:14, borderWidth:2 }} /> : 'Add'}
            </button>
          </form>
        </div>
      )}

      <div className="card" style={{ padding:'0.75rem 1rem', marginBottom:0 }}>
        <input className="input" placeholder="Search by name or ID…" value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Driver ID</th><th>Name</th><th>License</th><th>Phone</th><th>Assigned Bus</th><th>On-Time %</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign:'center', padding:'2rem', color:'var(--text-3)' }}>No drivers found</td></tr>
            ) : filtered.map(d => (
              <tr key={d.id} style={{ opacity: d.flaggedForReview ? 0.85 : 1 }}>
                <td style={{ fontFamily:'var(--font-mono)', fontWeight:700, color:'var(--primary)' }}>{d.driverId}</td>
                <td style={{ fontWeight:600 }}>
                  {d.name}
                  {d.flaggedForReview && <span style={{ marginLeft:6, fontSize:'0.7rem', color:'var(--danger)', fontWeight:700 }}>⚠️ REVIEW</span>}
                </td>
                <td style={{ fontSize:'0.8rem', color:'var(--text-2)' }}>{d.licenseNumber}</td>
                <td style={{ fontSize:'0.8rem' }}>{d.phone}</td>
                <td style={{ fontFamily:'var(--font-mono)', fontSize:'0.8rem' }}>{d.assignedBus?.busId || '—'}</td>
                <td>
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    <div style={{ flex:1, height:6, borderRadius:3, background:'var(--bg-surface)', minWidth:60 }}>
                      <div style={{ height:'100%', width:`${d.onTimePercentage}%`, background:d.onTimePercentage>=90?'var(--success)':d.onTimePercentage>=80?'var(--warning)':'var(--danger)', borderRadius:3 }} />
                    </div>
                    <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.78rem', color:d.onTimePercentage>=90?'var(--success)':d.onTimePercentage>=80?'var(--warning)':'var(--danger)', fontWeight:700 }}>{d.onTimePercentage}%</span>
                  </div>
                </td>
                <td>
                  <span style={{ color:STATUS_COLORS[d.status]||'var(--text-2)', fontWeight:700, fontSize:'0.75rem', textTransform:'uppercase' }}>
                    <span className="dot" style={{ background:STATUS_COLORS[d.status]||'var(--text-3)', marginRight:4, verticalAlign:'middle' }} />
                    {d.status?.replace(/_/g,' ')}
                  </span>
                </td>
                <td>
                  <div style={{ display:'flex', gap:'0.35rem' }}>
                    <select className="input" value={d.status} onChange={e=>updateStatus(d.id, e.target.value)} style={{ padding:'2px 5px', fontSize:'0.72rem', width:'auto' }}>
                      {['ON_DUTY','AVAILABLE','OFF_DUTY','ON_LEAVE'].map(s=><option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                    </select>
                    <button className="btn btn-sm" style={{ padding:'2px 7px', fontSize:'0.7rem', background:d.flaggedForReview?'var(--success-dim)':'var(--danger-dim)', color:d.flaggedForReview?'var(--success)':'var(--danger)', border:'none' }}
                      onClick={()=>flagDriver(d.id, !d.flaggedForReview)}>
                      {d.flaggedForReview ? '✓ Clear' : '⚑ Flag'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}