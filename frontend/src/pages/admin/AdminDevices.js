// frontend/src/pages/admin/AdminDevices.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = { ONLINE:'var(--success)', OFFLINE:'var(--text-3)', MAINTENANCE:'var(--warning)', FAULTY:'var(--danger)' };
const STATUS_OPTIONS = ['ONLINE','OFFLINE','MAINTENANCE','FAULTY'];

export default function AdminDevices() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/devices').then(r => setDevices(Array.isArray(r.data.data) ? r.data.data : [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const updateDevice = async (id, status) => {
    try {
      await api.put(`/admin/devices/${id}`, { status });
      setDevices(prev => prev.map(d => d.id === id ? { ...d, status } : d));
      toast.success('Device updated');
    } catch (_) { toast.error('Update failed'); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">📡 IoT Devices</h1><p className="page-sub">{devices.filter(d=>d.status==='ONLINE').length}/{devices.length} devices online</p></div>
      </div>

      {loading ? <div className="loading-block"><div className="spinner" /></div> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Device ID</th><th>Name</th><th>Type</th><th>Location</th><th>Status</th><th>Battery</th><th>Last Ping</th><th>Actions</th></tr></thead>
            <tbody>
              {devices.map(d => (
                <tr key={d.id}>
                  <td style={{ fontFamily:'var(--font-mono)', fontSize:'0.75rem', color:'var(--primary)' }}>{d.deviceId}</td>
                  <td style={{ fontWeight:600, fontSize:'0.855rem' }}>{d.name}</td>
                  <td style={{ color:'var(--text-2)', fontSize:'0.82rem' }}>{d.type?.replace(/_/g,' ')}</td>
                  <td style={{ fontSize:'0.8rem' }}>{d.location?.name}</td>
                  <td>
                    <span style={{ color:STATUS_COLORS[d.status]||'var(--text-2)', fontWeight:700, fontSize:'0.75rem', textTransform:'uppercase', display:'flex', alignItems:'center', gap:5 }}>
                      <span className="dot" style={{ background:STATUS_COLORS[d.status]||'var(--text-3)' }} />
                      {d.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                      <div style={{ flex:1, height:5, borderRadius:3, background:'var(--bg-surface)', minWidth:50 }}>
                        <div style={{ height:'100%', width:`${d.batteryLevel||100}%`, background:d.batteryLevel<20?'var(--danger)':d.batteryLevel<50?'var(--warning)':'var(--success)', borderRadius:3 }} />
                      </div>
                      <span style={{ fontSize:'0.72rem', fontFamily:'var(--font-mono)' }}>{d.batteryLevel||100}%</span>
                    </div>
                  </td>
                  <td style={{ fontSize:'0.75rem', color:'var(--text-3)' }}>{d.lastPing ? new Date(d.lastPing).toLocaleTimeString() : '—'}</td>
                  <td>
                    <select className="input" value={d.status} onChange={e=>updateDevice(d.id,e.target.value)} style={{ padding:'2px 6px', fontSize:'0.75rem', width:'auto' }}>
                      {STATUS_OPTIONS.map(s=><option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}