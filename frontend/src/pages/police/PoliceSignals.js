/* eslint-disable no-unused-vars */
// frontend/src/pages/police/PoliceSignals.js
import React, { useState, useEffect } from 'react';
import { useSignals } from '../../contexts/SignalContext';
import { useSocket } from '../../contexts/SocketContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { SkeletonStats } from '../../components/common/LoadingSkeleton';
import { timeAgo } from '../../utils/helpers';

const PHASE_COLORS = { GREEN: '#10b981', RED: '#f43f5e', YELLOW: '#f59e0b' };
const PHASE_ICONS  = { GREEN: '🟢', RED: '🔴', YELLOW: '🟡' };

export default function PoliceSignals() {
  const { signals, loading, fetchSignals, setSignals } = useSignals();
  const { emit } = useSocket();
  const [selected, setSelected]   = useState(null);
  const [history,  setHistory]    = useState([]);
  const [filter,   setFilter]     = useState('all');
  const [overriding, setOverriding] = useState(null);

  useEffect(() => {
    api.get('/signals/history').then(r => setHistory(Array.isArray(r.data.data) ? r.data.data : [])).catch(() => {});
  }, []);

  const override = async (dbId, signalId, phase, reason = 'Manual override') => {
    setOverriding(dbId);
    try {
      const { data } = await api.put(`/signals/${dbId}/override`, { phase, reason });
      setSignals(prev => prev.map(s => s.id === dbId ? data.data : s));
      if (selected?.id === dbId) setSelected(data.data);
      emit('override_signal', { signalId, dbId, phase, duration: 120 });
      toast.success(`Signal ${signalId} → ${phase}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Override failed');
    } finally { setOverriding(null); }
  };

  const reset = async (dbId, signalId) => {
    try {
      const { data } = await api.put(`/signals/${dbId}/reset`);
      setSignals(prev => prev.map(s => s.id === dbId ? data.data : s));
      if (selected?.id === dbId) setSelected(data.data);
      toast.success(`Signal ${signalId} reset to auto`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Reset failed');
    }
  };

  const activateCorridor = async (ids) => {
    try {
      await api.post('/signals/emergency-corridor', {
        signalIds: ids,
        reason:    'Emergency corridor — police command',
        duration:  600,
      });
      fetchSignals();
      toast.success(`${ids.length} signals → GREEN corridor`);
    } catch (err) { toast.error('Corridor activation failed'); }
  };

  const visibleSignals = filter === 'all'
    ? signals
    : filter === 'overridden'
      ? signals.filter(s => s.isOverridden)
      : signals.filter(s => s.currentPhase === filter);

  const overrideCount = signals.filter(s => s.isOverridden).length;

  if (loading) return <SkeletonStats count={4} />;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">🚦 Signal Control</h1>
          <p className="page-sub">{signals.length} signals · {overrideCount} overridden</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={fetchSignals}>🔄 Refresh</button>
          {signals.length > 0 && (
            <button className="btn btn-warning btn-sm"
              onClick={() => activateCorridor(signals.slice(0, 5).map(s => s.signalId))}>
              🟢 Test Corridor (5 signals)
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        {[
          { key: 'all',        label: `All (${signals.length})` },
          { key: 'overridden', label: `Overridden (${overrideCount})` },
          { key: 'GREEN',      label: `🟢 Green` },
          { key: 'RED',        label: `🔴 Red` },
          { key: 'YELLOW',     label: `🟡 Yellow` },
        ].map(f => (
          <button key={f.key} className={`btn btn-sm ${filter === f.key ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 340px' : '1fr', gap: '1.1rem' }}>
        <div>
          {visibleSignals.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-2)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚦</div>
              <p>No signals match the current filter.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: '0.75rem' }}>
              {visibleSignals.map(sig => {
                const color = PHASE_COLORS[sig.currentPhase] || '#94a3b8';
                const busy  = overriding === sig.id;
                return (
                  <div key={sig.id} className="card"
                    style={{ cursor: 'pointer', borderColor: selected?.id === sig.id ? 'var(--primary)' : sig.isOverridden ? `${color}80` : 'var(--border)', transition: 'all 0.15s' }}
                    onClick={() => setSelected(s => s?.id === sig.id ? null : sig)}>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{sig.name}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>{sig.signalId}</div>
                      </div>
                      <span style={{ fontSize: '1.25rem' }}>{PHASE_ICONS[sig.currentPhase] || '⚪'}</span>
                    </div>

                    <div style={{ fontSize: '0.75rem', color, fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>
                      {sig.currentPhase}
                    </div>

                    {sig.isOverridden && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--warning)', fontWeight: 600, marginBottom: 6 }}>
                        ⚠️ OVERRIDE — {sig.overrideReason?.slice(0, 30)}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.6rem' }}>
                      {['GREEN', 'RED', 'YELLOW'].map(p => (
                        <button key={p} disabled={busy || sig.currentPhase === p}
                          className="btn btn-sm"
                          style={{ flex: 1, padding: '3px 4px', fontSize: '0.7rem', justifyContent: 'center', background: `${PHASE_COLORS[p]}18`, color: PHASE_COLORS[p], border: `1px solid ${PHASE_COLORS[p]}40`, opacity: sig.currentPhase === p ? 0.4 : 1 }}
                          onClick={e => { e.stopPropagation(); override(sig.id, sig.signalId, p); }}>
                          {busy ? '…' : PHASE_ICONS[p]}
                        </button>
                      ))}
                      {sig.isOverridden && (
                        <button className="btn btn-sm"
                          style={{ padding: '3px 6px', fontSize: '0.65rem', color: 'var(--text-2)', border: '1px solid var(--border)' }}
                          onClick={e => { e.stopPropagation(); reset(sig.id, sig.signalId); }}>
                          ↺
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span style={{ fontWeight: 700 }}>{selected.name}</span>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-2)' }} onClick={() => setSelected(null)}>✕</button>
              </div>

              {[
                ['Signal ID',   selected.signalId],
                ['Status',      selected.status],
                ['Phase',       <span key="p" style={{ color: PHASE_COLORS[selected.currentPhase], fontWeight: 700, textTransform: 'uppercase' }}>{selected.currentPhase}</span>],
                ['Override',    selected.isOverridden ? '⚠️ Active' : '✅ Auto'],
                ['Override By', selected.overriddenBy?.name || '—'],
                ['Reason',      selected.overrideReason || '—'],
                ['Override At', selected.overrideAt ? timeAgo(selected.overrideAt) : '—'],
              ].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
                  <span style={{ color: 'var(--text-2)' }}>{l}</span>
                  <span style={{ fontWeight: 500, textAlign: 'right', maxWidth: 160 }}>{v}</span>
                </div>
              ))}

              <div style={{ marginTop: '0.75rem' }}>
                <label style={{ marginBottom: 6 }}>Force Phase</label>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  {['GREEN', 'RED', 'YELLOW'].map(p => (
                    <button key={p} className="btn btn-sm"
                      style={{ flex: 1, justifyContent: 'center', background: `${PHASE_COLORS[p]}18`, color: PHASE_COLORS[p], border: `1px solid ${PHASE_COLORS[p]}40` }}
                      onClick={() => override(selected.id, selected.signalId, p)}>
                      {PHASE_ICONS[p]} {p}
                    </button>
                  ))}
                </div>
              </div>

              {selected.isOverridden && (
                <button className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: '0.75rem' }}
                  onClick={() => reset(selected.id, selected.signalId)}>
                  ↺ Reset to Auto
                </button>
              )}
            </div>

            <div className="card">
              <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-2)', marginBottom: '0.75rem' }}>
                Fleet Summary
              </div>
              {[
                ['🟢 Green',      signals.filter(s => s.currentPhase === 'GREEN').length],
                ['🔴 Red',        signals.filter(s => s.currentPhase === 'RED').length],
                ['🟡 Yellow',     signals.filter(s => s.currentPhase === 'YELLOW').length],
                ['⚠️ Overridden', overrideCount],
                ['✅ Auto',       signals.filter(s => !s.isOverridden).length],
              ].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.855rem' }}>
                  <span>{l}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{v}</span>
                </div>
              ))}
            </div>

            {history.length > 0 && (
              <div className="card" style={{ padding: 0 }}>
                <div className="card-header">Override History</div>
                <div style={{ maxHeight: 180, overflowY: 'auto' }}>
                  {history.slice(0, 10).map((h, i) => (
                    <div key={i} style={{ padding: '0.55rem 1rem', borderBottom: '1px solid var(--border)', fontSize: '0.78rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 600 }}>{h.signalName}</span>
                        <span style={{ color: PHASE_COLORS[h.phase], fontWeight: 700 }}>{PHASE_ICONS[h.phase]} {h.phase}</span>
                      </div>
                      <div style={{ color: 'var(--text-2)', marginTop: 2 }}>{h.by} · {h.reason?.slice(0, 40)}</div>
                      <div style={{ color: 'var(--text-3)', marginTop: 1 }}>{timeAgo(h.at)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}