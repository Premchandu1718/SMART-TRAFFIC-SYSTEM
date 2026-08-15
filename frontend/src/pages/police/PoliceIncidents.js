/* eslint-disable no-unused-vars */
// frontend/src/pages/police/PoliceIncidents.js
import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import IncidentForm from '../../components/common/IncidentForm';
import { SkeletonTable } from '../../components/common/LoadingSkeleton';
import { useSocket } from '../../contexts/SocketContext';
import toast from 'react-hot-toast';
import { timeAgo, titleCase, severityColor, downloadCSV } from '../../utils/helpers';

const STATUS_NEXT = {
  REPORTED:   'TRIAGED',
  TRIAGED:    'ASSIGNED',
  ASSIGNED:   'RESPONDING',
  RESPONDING: 'ON_SCENE',
  ON_SCENE:   'RESOLVING',
  RESOLVING:  'RESOLVED',
  RESOLVED:   'REPORT_FILED',
};
const STATUS_LABEL = {
  REPORTED:     { color: 'var(--info)',    label: 'Reported' },
  TRIAGED:      { color: 'var(--warning)', label: 'Triaged' },
  ASSIGNED:     { color: 'var(--warning)', label: 'Assigned' },
  RESPONDING:   { color: 'var(--c-heavy)', label: 'Responding' },
  ON_SCENE:     { color: 'var(--danger)',  label: 'On Scene' },
  RESOLVING:    { color: 'var(--warning)', label: 'Resolving' },
  RESOLVED:     { color: 'var(--success)', label: 'Resolved' },
  REPORT_FILED: { color: 'var(--success)', label: 'Filed' },
  ARCHIVED:     { color: 'var(--text-3)',  label: 'Archived' },
  FALSE_ALARM:  { color: 'var(--text-3)',  label: 'False Alarm' },
};
const SEV_COLOR = { LOW: 'var(--success)', MEDIUM: 'var(--warning)', HIGH: 'var(--c-heavy)', CRITICAL: 'var(--danger)' };

export default function PoliceIncidents() {
  const { incidents: socketIncidents } = useSocket();
  const [incidents, setIncidents]     = useState([]);
  const [officers,  setOfficers]      = useState([]);
  const [loading,   setLoading]       = useState(true);
  const [filters,   setFilters]       = useState({ status: '', severity: '', type: '' });
  const [search,    setSearch]        = useState('');
  const [showForm,  setShowForm]      = useState(false);
  const [selected,  setSelected]      = useState(null);
  const [assigning, setAssigning]     = useState(false);
  const [assignOfficerId, setAssignOfficerId] = useState('');

  const fetchIncidents = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams(Object.fromEntries(Object.entries(filters).filter(([, v]) => v)));
      const { data } = await api.get(`/incidents?${p}&limit=100`);
      setIncidents(Array.isArray(data.data?.data) ? data.data.data : []);
    } catch (_) { toast.error('Failed to load incidents'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchIncidents(); }, [fetchIncidents]);

  useEffect(() => {
    api.get('/police/officers').then(r => setOfficers(Array.isArray(r.data.data) ? r.data.data : [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (socketIncidents.length > 0) {
      setIncidents(prev => {
        const map = new Map(prev.map(i => [i.id, i]));
        socketIncidents.forEach(i => { if (i.id) map.set(i.id, i); });
        return Array.from(map.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      });
    }
  }, [socketIncidents]);

  const updateStatus = async (id, status) => {
    try {
      const { data } = await api.put(`/incidents/${id}`, { status });
      setIncidents(prev => prev.map(i => i.id === id ? data.data : i));
      if (selected?.id === id) setSelected(data.data);
      toast.success(`Status → ${status.replace(/_/g,' ')}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    }
  };

  const assignOfficer = async (incidentId) => {
    if (!assignOfficerId) return toast.error('Select an officer');
    setAssigning(true);
    try {
      await api.post('/police/assign', { incidentId, officerId: assignOfficerId });
      await fetchIncidents();
      setSelected(prev => prev ? { ...prev, assignedTo: officers.find(o => o.id === assignOfficerId) } : prev);
      setAssignOfficerId('');
      toast.success('Officer assigned');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Assignment failed');
    } finally { setAssigning(false); }
  };

  const markFalseAlarm = async (id) => {
    try {
      await api.put(`/incidents/${id}`, { status: 'FALSE_ALARM', updateMessage: 'Marked as false alarm' });
      setIncidents(prev => prev.map(i => i.id === id ? { ...i, status: 'FALSE_ALARM' } : i));
      if (selected?.id === id) setSelected(s => ({ ...s, status: 'FALSE_ALARM' }));
      toast.success('Marked as false alarm');
    } catch (err) { toast.error('Failed'); }
  };

  const filtered = incidents.filter(i => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      i.location?.name?.toLowerCase().includes(q) ||
      i.type?.toLowerCase().includes(q) ||
      i.incidentId?.toLowerCase().includes(q)
    );
  });

  const stats = {
    total:    filtered.length,
    critical: filtered.filter(i => i.severity === 'CRITICAL').length,
    active:   filtered.filter(i => !['RESOLVED', 'ARCHIVED', 'FALSE_ALARM', 'REPORT_FILED'].includes(i.status)).length,
    resolved: filtered.filter(i => i.status === 'RESOLVED').length,
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">⚠️ Incident Management</h1>
          <p className="page-sub">{stats.active} active · {stats.critical} critical · {stats.resolved} resolved</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-ghost btn-sm"
            onClick={() => downloadCSV(filtered.map(i => ({
              ID: i.incidentId, Type: i.type, Severity: i.severity,
              Status: i.status, Location: i.location?.name,
              Reported: new Date(i.createdAt).toLocaleString(),
            })), 'incidents')}>
            ⬇ Export CSV
          </button>
          <button className="btn btn-danger btn-sm" onClick={() => setShowForm(true)}>+ Report Incident</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
        {[
          { label: 'Total',    val: stats.total,    color: 'var(--primary)' },
          { label: 'Active',   val: stats.active,   color: 'var(--warning)' },
          { label: 'Critical', val: stats.critical, color: 'var(--danger)' },
          { label: 'Resolved', val: stats.resolved, color: 'var(--success)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '0.85rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: s.color, fontFamily: 'var(--font-mono)' }}>{s.val}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-2)', fontWeight: 700, textTransform: 'uppercase', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: '1rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 160px' }}>
            <label>Search</label>
            <input className="input" placeholder="Location, type, ID…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {[
            { k: 'status',   opts: ['', 'REPORTED', 'TRIAGED', 'ASSIGNED', 'RESPONDING', 'ON_SCENE', 'RESOLVING', 'RESOLVED', 'REPORT_FILED', 'ARCHIVED', 'FALSE_ALARM'] },
            { k: 'severity', opts: ['', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
            { k: 'type',     opts: ['', 'ACCIDENT', 'BREAKDOWN', 'ROAD_CLOSURE', 'FLOODING', 'PROTEST', 'CONSTRUCTION', 'FIRE', 'MEDICAL', 'POTHOLE', 'SIGNAL_FAULT', 'OTHER'] },
          ].map(f => (
            <div key={f.k} style={{ flex: '1 1 130px' }}>
              <label style={{ textTransform: 'capitalize' }}>{f.k}</label>
              <select className="input" value={filters[f.k]} onChange={e => setFilters(p => ({ ...p, [f.k]: e.target.value }))}>
                {f.opts.map(o => <option key={o} value={o}>{o ? o.replace(/_/g,' ') : `All ${f.k}s`}</option>)}
              </select>
            </div>
          ))}
          <button className="btn btn-ghost btn-sm" onClick={fetchIncidents}>🔄 Refresh</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 380px' : '1fr', gap: '1.1rem' }}>
        <div className="table-wrap">
          {loading ? <SkeletonTable rows={8} cols={7} /> : (
            <table>
              <thead>
                <tr><th>ID</th><th>Type</th><th>Location</th><th>Severity</th><th>Status</th><th>Assigned</th><th>Time</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-3)' }}>No incidents found</td></tr>
                ) : filtered.map(inc => {
                  const st = STATUS_LABEL[inc.status] || { color: 'var(--text-2)', label: inc.status };
                  return (
                    <tr key={inc.id} onClick={() => setSelected(s => s?.id === inc.id ? null : inc)}
                      style={{ cursor: 'pointer', background: selected?.id === inc.id ? 'var(--bg-hover)' : 'transparent' }}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-3)' }}>{inc.incidentId?.slice(-8)}</td>
                      <td style={{ fontWeight: 600 }}>{titleCase(inc.type)}</td>
                      <td>
                        <div>{inc.location?.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>{inc.location?.road}</div>
                      </td>
                      <td><span style={{ color: SEV_COLOR[inc.severity], fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase' }}>{inc.severity}</span></td>
                      <td><span style={{ color: st.color, fontWeight: 600, fontSize: '0.78rem' }}>{st.label}</span></td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{inc.assignedTo?.name || <span style={{ color: 'var(--text-3)' }}>Unassigned</span>}</td>
                      <td style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{timeAgo(inc.createdAt)}</td>
                      <td onClick={e => e.stopPropagation()}>
                        {STATUS_NEXT[inc.status] && (
                          <button className="btn btn-sm btn-primary"
                            style={{ fontSize: '0.72rem', padding: '2px 8px' }}
                            onClick={() => updateStatus(inc.id, STATUS_NEXT[inc.status])}>
                            → {STATUS_NEXT[inc.status].replace(/_/g,' ')}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {selected && (
          <div className="card" style={{ position: 'sticky', top: 'calc(var(--topbar) + 1rem)', alignSelf: 'flex-start', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ fontWeight: 700, fontFamily: 'var(--font-display)' }}>{titleCase(selected.type)}</span>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-2)' }} onClick={() => setSelected(null)}>✕</button>
            </div>

            {[
              ['ID',          selected.incidentId],
              ['Severity',    <span key="sv" style={{ color: SEV_COLOR[selected.severity], fontWeight: 700, textTransform: 'uppercase' }}>{selected.severity}</span>],
              ['Status',      <span key="st" style={{ color: STATUS_LABEL[selected.status]?.color, fontWeight: 600 }}>{STATUS_LABEL[selected.status]?.label || selected.status}</span>],
              ['Location',    selected.location?.name],
              ['Reported',    timeAgo(selected.createdAt)],
              ['Reporter',    selected.reportedBy?.name || '—'],
              ['Assigned To', selected.assignedTo?.name || 'Unassigned'],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
                <span style={{ color: 'var(--text-2)' }}>{l}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}

            {selected.description && (
              <div style={{ marginTop: '0.75rem', padding: '0.6rem', background: 'var(--bg-surface)', borderRadius: 8, fontSize: '0.82rem', color: 'var(--text-2)' }}>
                {selected.description}
              </div>
            )}

            {STATUS_NEXT[selected.status] && (
              <button className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: '0.75rem' }}
                onClick={() => updateStatus(selected.id, STATUS_NEXT[selected.status])}>
                → Advance to {STATUS_NEXT[selected.status].replace(/_/g,' ')}
              </button>
            )}

            {['REPORTED', 'TRIAGED'].includes(selected.status) && (
              <div style={{ marginTop: '0.75rem' }}>
                <label>Assign Officer</label>
                <div style={{ display: 'flex', gap: '0.4rem', marginTop: 4 }}>
                  <select className="input" value={assignOfficerId} onChange={e => setAssignOfficerId(e.target.value)} style={{ flex: 1 }}>
                    <option value="">Select officer…</option>
                    {officers.filter(o => o.status === 'AVAILABLE').map(o => (
                      <option key={o.id} value={o.id}>{o.name} — {o.badge}</option>
                    ))}
                  </select>
                  <button className="btn btn-ghost btn-sm" disabled={assigning || !assignOfficerId}
                    onClick={() => assignOfficer(selected.id)}>
                    {assigning ? '…' : 'Assign'}
                  </button>
                </div>
              </div>
            )}

            {['REPORTED', 'TRIAGED'].includes(selected.status) && (
              <button className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem', color: 'var(--text-3)', fontSize: '0.75rem' }}
                onClick={() => markFalseAlarm(selected.id)}>
                Mark as False Alarm
              </button>
            )}

            {selected.updates?.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-3)', marginBottom: 6 }}>Timeline</div>
                {selected.updates.slice(-5).reverse().map((u, i) => (
                  <div key={i} style={{ padding: '0.4rem 0.6rem', background: 'var(--bg-surface)', borderRadius: 6, marginBottom: 4, fontSize: '0.78rem' }}>
                    <div style={{ color: 'var(--text-1)' }}>{u.message}</div>
                    <div style={{ color: 'var(--text-3)', marginTop: 2 }}>{timeAgo(u.timestamp)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {showForm && <IncidentForm onSuccess={() => { setShowForm(false); fetchIncidents(); }} onCancel={() => setShowForm(false)} />}
    </div>
  );
}