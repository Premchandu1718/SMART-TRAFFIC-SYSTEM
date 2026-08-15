// frontend/src/pages/citizen/CitizenAlerts.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useSocket } from '../../contexts/SocketContext';
import IncidentForm from '../../components/common/IncidentForm';
import { timeAgo, titleCase } from '../../utils/helpers';

export default function CitizenAlerts() {
  const { alerts: socketAlerts } = useSocket();
  const [dbAlerts, setDbAlerts] = useState([]);
  const [myIncidents, setMyIncidents] = useState([]);
  const [tab, setTab] = useState('alerts');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/citizen/alerts'), api.get('/citizen/my-incidents')])
      .then(([a, i]) => { setDbAlerts(a.data.data || []); setMyIncidents(i.data.data || []); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  // Merge db + socket alerts, deduplicate
  const allAlerts = [...socketAlerts, ...dbAlerts].filter((v,i,a) => a.findIndex(t => (t._id||t.id) === (v._id||v.id)) === i);

  const SEV_STYLES = {
    critical: { bg:'var(--danger-dim)', border:'rgba(244,63,94,0.3)', color:'var(--danger)', icon:'🚨' },
    warning:  { bg:'var(--warning-dim)', border:'rgba(245,158,11,0.3)', color:'var(--warning)', icon:'⚠️' },
    info:     { bg:'rgba(59,130,246,0.1)', border:'rgba(59,130,246,0.3)', color:'var(--info)', icon:'ℹ️' },
  };
  const STATUS_COLORS = { reported:'var(--info)', triaged:'var(--warning)', assigned:'var(--warning)', responding:'var(--c-heavy)', on_scene:'var(--danger)', resolved:'var(--success)', archived:'var(--text-3)' };
  // AlertSeverity and incident status enums serialize uppercase (e.g. "CRITICAL",
  // "ON_SCENE") — normalize to lowercase so these lookups actually match.
  const sevStyleOf = (a) => SEV_STYLES[(a.severity || '').toLowerCase()] || SEV_STYLES.info;
  const statusColorOf = (inc) => STATUS_COLORS[(inc.status || '').toLowerCase()] || 'var(--border)';

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🔔 Alerts & Reports</h1><p className="page-sub">System alerts and your incident reports</p></div>
        <button className="btn btn-danger" onClick={() => setShowForm(true)}>⚠️ Report Issue</button>
      </div>

      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1rem' }}>
        {[['alerts',`Alerts (${allAlerts.length})`],['my',`My Reports (${myIncidents.length})`]].map(([t,l]) => (
          <button key={t} className={`btn btn-sm ${tab===t?'btn-primary':'btn-ghost'}`} onClick={() => setTab(t)}>{l}</button>
        ))}
      </div>

      {tab === 'alerts' ? (
        <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
          {allAlerts.length === 0 ? (
            <div className="card empty-state"><div className="icon">✅</div><p>No active alerts — roads are clear!</p></div>
          ) : allAlerts.map((a, i) => {
            const s = sevStyleOf(a);
            return (
              <div key={a._id||i} style={{ background:s.bg, border:`1px solid ${s.border}`, borderRadius:'var(--radius-lg)', padding:'1rem 1.25rem' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'0.6rem' }}>
                    <span style={{ fontSize:'1.1rem' }}>{s.icon}</span>
                    <span style={{ fontWeight:700, color:s.color }}>{a.title}</span>
                  </div>
                  <span style={{ fontSize:'0.72rem', color:'var(--text-3)' }}>{a.createdAt ? timeAgo(a.createdAt) : ''}</span>
                </div>
                {a.message && <p style={{ fontSize:'0.82rem', color:'var(--text-2)', marginLeft:26 }}>{a.message}</p>}
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
          {loading ? Array.from({length:3}).map((_,i)=><div key={i} className="skeleton" style={{height:80,borderRadius:12}} />) :
          myIncidents.length === 0 ? (
            <div className="card empty-state"><div className="icon">📋</div><p>You haven't reported any incidents yet</p><button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ Report Issue</button></div>
          ) : myIncidents.map(inc => (
            <div key={inc.id} className="card" style={{ borderLeft:`4px solid ${statusColorOf(inc)}` }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div>
                  <div style={{ fontWeight:700, fontSize:'0.9rem' }}>{titleCase(inc.type)}</div>
                  <div style={{ fontSize:'0.78rem', color:'var(--text-2)', marginTop:2 }}>📍 {inc.location?.name}</div>
                  {inc.description && <div style={{ fontSize:'0.78rem', color:'var(--text-2)', marginTop:2 }}>{inc.description}</div>}
                </div>
                <div style={{ textAlign:'right', flexShrink:0, marginLeft:'1rem' }}>
                  <span style={{ color:statusColorOf(inc), fontWeight:700, fontSize:'0.75rem', textTransform:'uppercase' }}>{inc.status?.replace(/_/g,' ')}</span>
                  <div style={{ fontSize:'0.7rem', color:'var(--text-3)', marginTop:2 }}>{timeAgo(inc.createdAt)}</div>
                </div>
              </div>
              {inc.updates?.length > 0 && (
                <div style={{ marginTop:'0.6rem', padding:'0.5rem', background:'var(--bg-surface)', borderRadius:8, fontSize:'0.78rem', color:'var(--text-2)' }}>
                  Latest: {inc.updates[inc.updates.length-1]?.message}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showForm && <IncidentForm onSuccess={() => { setShowForm(false); api.get('/citizen/my-incidents').then(r => setMyIncidents(r.data.data||[])).catch(()=>{}); }} onCancel={() => setShowForm(false)} />}
    </div>
  );
}
