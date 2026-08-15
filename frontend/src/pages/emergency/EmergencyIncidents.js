/* eslint-disable no-unused-vars */
// frontend/src/pages/emergency/EmergencyIncidents.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useSocket } from '../../contexts/SocketContext';
import toast from 'react-hot-toast';
import { timeAgo, titleCase, severityColor } from '../../utils/helpers';

const STAGES = ['REPORTED','TRIAGED','ASSIGNED','RESPONDING','ON_SCENE','RESOLVING','RESOLVED','REPORT_FILED','ARCHIVED'];

export default function EmergencyIncidents() {
  const { incidents: socketIncidents, emit } = useSocket();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/incidents?limit=50').then(r => setIncidents(Array.isArray(r.data.data?.data) ? r.data.data.data : [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (socketIncidents.length > 0) {
      setIncidents(prev => {
        const map = new Map(prev.map(i => [i.id, i]));
        socketIncidents.forEach(i => { if (i.id) map.set(i.id, i); });
        return Array.from(map.values()).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
      });
    }
  }, [socketIncidents]);

  const advance = async (id, nextStatus) => {
    try {
      const { data } = await api.put(`/incidents/${id}`, { status: nextStatus });
      setIncidents(prev => prev.map(i => i.id === id ? data.data : i));
      if (selected?.id === id) setSelected(data.data);
      toast.success(`→ ${nextStatus.replace(/_/g,' ')}`);
      if (['ASSIGNED','ON_SCENE'].includes(nextStatus)) {
        emit('escalate_to_police', { incidentId: id, status: nextStatus });
      }
    } catch (err) { toast.error(err.response?.data?.error || 'Update failed'); }
  };

  const SEV_COLOR = { CRITICAL:'var(--danger)', HIGH:'var(--c-heavy)', MEDIUM:'var(--warning)', LOW:'var(--success)' };
  const STAGE_COLOR = { REPORTED:'var(--info)', TRIAGED:'var(--warning)', ASSIGNED:'var(--warning)', RESPONDING:'var(--c-heavy)', ON_SCENE:'var(--danger)', RESOLVING:'var(--warning)', RESOLVED:'var(--success)', REPORT_FILED:'var(--success)', ARCHIVED:'var(--text-3)' };

  const nextStage = (status) => {
    const idx = STAGES.indexOf(status);
    return idx >= 0 && idx < STAGES.length - 1 ? STAGES[idx + 1] : null;
  };

  if (loading) return <div className="loading-block"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">⚠️ Incident Lifecycle</h1><p className="page-sub">Track incidents from report to archived</p></div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:'0.75rem', marginBottom:'1.25rem' }}>
        {['REPORTED','RESPONDING','ON_SCENE','RESOLVED'].map(stage => {
          const count = incidents.filter(i => i.status === stage).length;
          return (
            <div key={stage} style={{ padding:'0.75rem', background:'var(--bg-surface)', borderRadius:10, border:'1px solid var(--border)', textAlign:'center' }}>
              <div style={{ fontFamily:'var(--font-mono)', fontSize:'1.5rem', fontWeight:800, color:STAGE_COLOR[stage]||'var(--text-2)' }}>{count}</div>
              <div style={{ fontSize:'0.72rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'var(--text-3)', marginTop:2 }}>{stage.replace(/_/g,' ')}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display:'grid', gridTemplateColumns: selected ? '1fr 360px' : '1fr', gap:'1.1rem' }}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Type</th><th>Location</th><th>Severity</th><th>Stage</th><th>Time</th><th>Vehicles</th><th>Actions</th></tr></thead>
            <tbody>
              {incidents.map(inc => (
                <tr key={inc.id} onClick={() => setSelected(inc)} style={{ cursor:'pointer' }}>
                  <td style={{ fontWeight:600 }}>{titleCase(inc.type)}</td>
                  <td style={{ fontSize:'0.82rem' }}>{inc.location?.name}</td>
                  <td><span style={{ color:SEV_COLOR[inc.severity], fontWeight:700, fontSize:'0.75rem', textTransform:'uppercase' }}>{inc.severity}</span></td>
                  <td><span style={{ color:STAGE_COLOR[inc.status]||'var(--text-2)', fontWeight:600, fontSize:'0.78rem' }}>{inc.status?.replace(/_/g,' ')}</span></td>
                  <td style={{ fontSize:'0.75rem', color:'var(--text-3)' }}>{timeAgo(inc.createdAt)}</td>
                  <td style={{ fontFamily:'var(--font-mono)', fontSize:'0.82rem' }}>{inc.emergencyVehicles?.length || 0}</td>
                  <td onClick={e=>e.stopPropagation()}>
                    {nextStage(inc.status) && (
                      <button className="btn btn-sm btn-primary" style={{ fontSize:'0.72rem', padding:'2px 8px' }} onClick={() => advance(inc.id, nextStage(inc.status))}>
                        → {nextStage(inc.status).replace(/_/g,' ')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selected && (
          <div className="card" style={{ position:'sticky', top:'calc(var(--topbar)+1rem)', alignSelf:'flex-start' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.75rem' }}>
              <span style={{ fontWeight:700, fontFamily:'var(--font-display)' }}>{titleCase(selected.type)}</span>
              <button style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-2)' }} onClick={()=>setSelected(null)}>✕</button>
            </div>
            <div style={{ marginBottom:'0.75rem' }}>
              <div style={{ display:'flex', gap:2, marginBottom:4 }}>
                {STAGES.slice(0,7).map(s => (
                  <div key={s} style={{ flex:1, height:5, borderRadius:2, background: STAGES.indexOf(s) <= STAGES.indexOf(selected.status) ? STAGE_COLOR[selected.status]||'var(--primary)' : 'var(--bg-surface)' }} />
                ))}
              </div>
              <div style={{ fontSize:'0.72rem', color:STAGE_COLOR[selected.status]||'var(--text-2)', fontWeight:700, textTransform:'uppercase' }}>{selected.status?.replace(/_/g,' ')}</div>
            </div>
            {[['Location', selected.location?.name], ['Severity', <span key="sv" style={{ color:SEV_COLOR[selected.severity], fontWeight:700, textTransform:'uppercase' }}>{selected.severity}</span>], ['Reporter', selected.reportedBy?.name||'—'], ['Assigned To', selected.assignedTo?.name||'Unassigned'], ['Vehicles', selected.emergencyVehicles?.length||0], ['Reported', timeAgo(selected.createdAt)]].map(([l,v]) => (
              <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'0.3rem 0', borderBottom:'1px solid var(--border)', fontSize:'0.82rem' }}>
                <span style={{ color:'var(--text-2)' }}>{l}</span><span style={{ fontWeight:500 }}>{v}</span>
              </div>
            ))}
            {selected.description && <div style={{ marginTop:'0.75rem', padding:'0.6rem', background:'var(--bg-surface)', borderRadius:8, fontSize:'0.82rem', color:'var(--text-2)' }}>{selected.description}</div>}
            <div style={{ marginTop:'0.75rem', display:'flex', gap:'0.4rem', flexWrap:'wrap' }}>
              {STAGES.filter(s=>s!==selected.status).slice(0,4).map(s=>(
                <button key={s} className="btn btn-ghost btn-sm" style={{ fontSize:'0.72rem' }} onClick={()=>advance(selected.id, s)}>→ {s.replace(/_/g,' ')}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}