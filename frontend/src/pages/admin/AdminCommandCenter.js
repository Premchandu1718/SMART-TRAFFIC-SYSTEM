// frontend/src/pages/admin/AdminCommandCenter.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useSocket } from '../../contexts/SocketContext';
import { useBuses } from '../../contexts/BusContext';
import { useVehicles } from '../../contexts/VehicleContext';
import { useIncidents } from '../../contexts/IncidentContext';
import StatCard from '../../components/common/StatCard';
import LeafletMap from '../../components/common/LeafletMap';
import AlertBanner from '../../components/common/AlertBanner';
import { timeAgo, titleCase } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function AdminCommandCenter() {
  const { iotData, liveEvents, vehicles: liveVehicles, buses: liveBuses, connected } = useSocket();
  const { buses } = useBuses();
  const { vehicles } = useVehicles();
  const { activeIncidents } = useIncidents();
  const [stats, setStats] = useState(null);
  const [layers, setLayers] = useState({ sensors:true, incidents:true, vehicles:true, buses:true });
  const [alertForm, setAlertForm] = useState({ title:'', message:'', severity:'info', targetRoles:['all'] });
  const [sendingAlert, setSendingAlert] = useState(false);

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data.data)).catch(() => {});
  }, []);

  const liveVehicleList = vehicles.map(v => {
    const live = liveVehicles[v.vehicleId];
    return live ? { ...v, currentLocation: { ...v.currentLocation, coordinates: { lat:live.lat, lng:live.lng } } } : v;
  });

  const liveBusList = buses.map(b => {
    const live = liveBuses[b.busId];
    return live ? { ...b, currentLocation:{ lat:live.lat, lng:live.lng } } : b;
  });

  const sendAlert = async () => {
    if (!alertForm.title) return toast.error('Title required');
    setSendingAlert(true);
    try {
      await api.post('/police/alerts', alertForm);
      toast.success('Alert broadcast to all dashboards');
      setAlertForm({ title:'', message:'', severity:'info', targetRoles:['all'] });
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSendingAlert(false); }
  };

  const EVENT_ICONS = { incident:'⚠️', dispatch:'🚑', signal:'🚦', alert:'📢', green_corridor:'🟢', escalation:'🔼', announcement:'📣' };

  return (
    <div className="page stagger">
      <AlertBanner />
      <div className="page-header">
        <div><h1 className="page-title">⚙️ City Command Center</h1><p className="page-sub">Full system overview — admin access</p></div>
        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:'0.82rem', color:'var(--text-2)' }}>
            <div className={`dot ${connected ? 'dot-online' : 'dot-danger'}`} />
            {connected ? 'All systems live' : 'Reconnecting…'}
          </div>
        </div>
      </div>

      <div className="g4">
        <StatCard title="Total Users"     value={stats?.users?.total ?? '—'}                icon="👥" color="var(--primary)" subtitle={`${stats?.users?.active ?? '—'} active`} />
        <StatCard title="Active Incidents" value={stats?.incidents?.active ?? activeIncidents.length} icon="⚠️" color="var(--danger)" subtitle={`${stats?.incidents?.resolvedToday ?? 0} resolved today`} />
        <StatCard title="Buses Active"    value={stats?.buses?.active ?? buses.filter(b=>(b.status||'').toLowerCase()==='active').length} icon="🚌" color="var(--success)" />
        <StatCard title="IoT Devices"     value={stats?.devices?.total ?? '—'}              icon="📡" color="var(--info)" subtitle={`${stats?.devices?.online ?? '—'} online`} />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:'1.1rem' }}>
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div className="card-header">
            Master City Map
            <div style={{ display:'flex', gap:'0.35rem' }}>
              {Object.keys(layers).map(k => (
                <button key={k} className={`btn btn-sm ${layers[k]?'btn-primary':'btn-ghost'}`} style={{ padding:'2px 8px', fontSize:'0.68rem' }} onClick={()=>setLayers(p=>({...p,[k]:!p[k]}))}>
                  {k}
                </button>
              ))}
            </div>
          </div>
          <LeafletMap
            sensors={layers.sensors ? iotData : []}
            incidents={layers.incidents ? activeIncidents : []}
            vehicles={layers.vehicles ? liveVehicleList : []}
            buses={layers.buses ? liveBusList : []}
            height="480px"
          />
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div className="card" style={{ padding:0, flex:1 }}>
            <div className="card-header">Live City Events</div>
            <div style={{ maxHeight:240, overflowY:'auto' }}>
              {liveEvents.length === 0 ? <div style={{ padding:'0.75rem 1rem', color:'var(--text-3)', fontSize:'0.8rem' }}>Waiting for events…</div>
              : liveEvents.slice(0,15).map(e => (
                <div key={e.id} style={{ padding:'0.5rem 1rem', borderBottom:'1px solid var(--border)', display:'flex', gap:'0.5rem', alignItems:'flex-start', fontSize:'0.78rem' }}>
                  <span>{EVENT_ICONS[e.type] || '📡'}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:600 }}>{titleCase(e.type)}</div>
                    <div style={{ color:'var(--text-2)', fontSize:'0.72rem' }}>{e.data?.title || e.data?.location?.name || e.data?.signalId || JSON.stringify(e.data).slice(0,40)}</div>
                  </div>
                  <span style={{ color:'var(--text-3)', whiteSpace:'nowrap', fontSize:'0.7rem' }}>{timeAgo(e.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div style={{ fontWeight:700, fontSize:'0.855rem', fontFamily:'var(--font-display)', marginBottom:'0.75rem' }}>📢 Broadcast Alert</div>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
              <input className="input" placeholder="Alert title…" value={alertForm.title} onChange={e=>setAlertForm(p=>({...p,title:e.target.value}))} />
              <textarea className="input" rows={2} placeholder="Message…" value={alertForm.message} onChange={e=>setAlertForm(p=>({...p,message:e.target.value}))} style={{ resize:'none' }} />
              <div style={{ display:'flex', gap:'0.4rem' }}>
                {['info','warning','critical'].map(s => (
                  <button key={s} className="btn btn-sm" style={{ flex:1, justifyContent:'center', fontSize:'0.72rem', textTransform:'capitalize', background:alertForm.severity===s?'var(--bg-hover)':'transparent', border:`1px solid ${alertForm.severity===s?'var(--primary)':'var(--border)'}`, color:alertForm.severity===s?'var(--primary)':'var(--text-2)' }} onClick={()=>setAlertForm(p=>({...p,severity:s}))}>
                    {s}
                  </button>
                ))}
              </div>
              <button className="btn btn-danger" style={{ justifyContent:'center' }} onClick={sendAlert} disabled={sendingAlert || !alertForm.title}>
                {sendingAlert ? <><span className="spinner" style={{ width:15, height:15, borderWidth:2 }} /> Broadcasting…</> : '📢 Broadcast to All'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}