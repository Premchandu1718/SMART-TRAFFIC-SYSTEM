/* eslint-disable no-unused-vars */
// frontend/src/pages/police/PoliceOfficers.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useSocket } from '../../contexts/SocketContext';
import LeafletMap from '../../components/common/LeafletMap';
import toast from 'react-hot-toast';
import { timeAgo } from '../../utils/helpers';

const STATUS_COLORS = { AVAILABLE:'var(--success)', RESPONDING:'var(--warning)', ON_SCENE:'var(--danger)', OFF_DUTY:'var(--text-3)', BREAK_TIME:'var(--info)' };

export default function PoliceOfficers() {
  const { officers: liveOfficers } = useSocket();
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ badge:'', name:'', rank:'Sub Inspector', phone:'', zone:'Central' });

  useEffect(() => {
    api.get('/police/officers').then(r => setOfficers(Array.isArray(r.data.data) ? r.data.data : [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const liveList = officers.map(o => {
    const live = liveOfficers[o.badge];
    return live ? { ...o, currentLocation: { lat: live.lat, lng: live.lng }, status: live.status || o.status } : o;
  });

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/police/officers/${id}`, { status });
      setOfficers(prev => prev.map(o => o.id === id ? { ...o, status } : o));
      toast.success('Status updated');
    } catch (_) { toast.error('Update failed'); }
  };

  const addOfficer = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/police/officers', form);
      setOfficers(prev => [data.data, ...prev]);
      setShowAdd(false);
      setForm({ badge:'', name:'', rank:'Sub Inspector', phone:'', zone:'Central' });
      toast.success('Officer added');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  if (loading) return <div className="loading-block"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">👮 Officer Management</h1><p className="page-sub">{officers.filter(o=>['AVAILABLE','RESPONDING','ON_SCENE'].includes(o.status)).length} on duty · {officers.length} total</p></div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(s => !s)}>+ Add Officer</button>
      </div>

      {showAdd && (
        <div className="card">
          <div style={{ fontWeight:700, marginBottom:'0.75rem', fontFamily:'var(--font-display)' }}>Add New Officer</div>
          <form onSubmit={addOfficer} style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:'0.75rem', alignItems:'end' }}>
            {[['badge','Badge No.','HYD-006'],['name','Full Name','Inspector Name'],['phone','Phone','9500001006'],['zone','Zone','Central']].map(([k,l,p]) => (
              <div key={k}><label>{l}</label><input className="input" placeholder={p} value={form[k]} onChange={e => setForm(pr=>({...pr,[k]:e.target.value}))} required /></div>
            ))}
            <div><label>Rank</label>
              <select className="input" value={form.rank} onChange={e => setForm(pr=>({...pr,rank:e.target.value}))}>
                {['Sub Inspector','Head Constable','Police Constable','Inspector','Deputy SP'].map(r=><option key={r}>{r}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary btn-sm" style={{ justifyContent:'center' }}>Add</button>
          </form>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:'1.1rem' }}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Badge</th><th>Name</th><th>Rank</th><th>Status</th><th>Zone</th><th>Actions</th></tr></thead>
            <tbody>
              {liveList.map(o => (
                <tr key={o.id}>
                  <td style={{ fontFamily:'var(--font-mono)', fontWeight:700, color:'var(--primary)' }}>{o.badge}</td>
                  <td style={{ fontWeight:600 }}>{o.name}</td>
                  <td style={{ color:'var(--text-2)', fontSize:'0.82rem' }}>{o.rank}</td>
                  <td>
                    <span style={{ color:STATUS_COLORS[o.status]||'var(--text-2)', fontWeight:700, fontSize:'0.75rem', textTransform:'uppercase' }}>
                      <span className="dot" style={{ background:STATUS_COLORS[o.status]||'var(--text-3)', marginRight:5, verticalAlign:'middle' }} />
                      {o.status?.replace(/_/g,' ')}
                    </span>
                  </td>
                  <td style={{ color:'var(--text-2)', fontSize:'0.82rem' }}>{o.zone}</td>
                  <td>
                    <select className="input" value={o.status} onChange={e => updateStatus(o.id, e.target.value)} style={{ padding:'3px 6px', fontSize:'0.75rem', width:'auto' }}>
                      {['AVAILABLE','RESPONDING','ON_SCENE','OFF_DUTY','BREAK_TIME'].map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div className="card-header">Officer Positions</div>
          <LeafletMap officers={liveList} height="400px" />
        </div>
      </div>
    </div>
  );
}