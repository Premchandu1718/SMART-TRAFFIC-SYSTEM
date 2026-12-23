// frontend/src/pages/admin/AdminAuditLog.js

import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { fmtDateTime, downloadCSV } from '../../utils/helpers';

const ROLE_COLORS = {
  citizen: 'var(--success)',
  police: 'var(--info)',
  transport_agency: 'var(--warning)',
  emergency_services: 'var(--danger)',
  admin: 'var(--secondary)'
};

export default function AdminAuditLog() {

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    user: '',
    role: '',
    action: ''
  });

  const [total, setTotal] = useState(0);

  // Fetch audit logs
  const fetchLogs = useCallback(async () => {

    setLoading(true);

    try {

      const p = new URLSearchParams(
        Object.fromEntries(
          Object.entries(filters).filter(([, v]) => v)
        )
      );

      const { data } = await api.get(
        `/admin/audit-logs?${p}&limit=100`
      );

      setLogs(
        Array.isArray(data.data?.data)
          ? data.data.data
          : []
      );

      setTotal(data.data?.total || 0);

    } catch (_) {
      // Preserve existing error handling
    } finally {
      setLoading(false);
    }

  }, [filters]);

  // Reload whenever filters change
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const ACTION_COLORS = {
    LOGIN: 'var(--success)',
    CREATE: 'var(--primary)',
    UPDATE: 'var(--warning)',
    DELETE: 'var(--danger)'
  };

  return (
    <div className="page">

      <div className="page-header">

        <div>
          <h1 className="page-title">📋 Audit Log</h1>
          <p className="page-sub">{total} total entries</p>
        </div>

        <button
          className="btn btn-ghost btn-sm"
          onClick={() =>
            downloadCSV(
              logs.map(l => ({
                Time: l.timestamp,
                User: l.userName,
                Role: l.userRole,
                Action: l.action,
                Entity: l.entity,
                IP: l.ip
              })),
              'audit_log'
            )
          }
        >
          ⬇ Export CSV
        </button>

      </div>

      <div
        className="card"
        style={{ padding: '0.75rem 1rem' }}
      >

        <div
          style={{
            display: 'flex',
            gap: '0.75rem',
            flexWrap: 'wrap'
          }}
        >

          <input
            className="input"
            placeholder="Filter by user name…"
            value={filters.user}
            onChange={e =>
              setFilters(p => ({
                ...p,
                user: e.target.value
              }))
            }
            style={{ flex: '1 1 200px' }}
          />

          <select
            className="input"
            value={filters.role}
            onChange={e =>
              setFilters(p => ({
                ...p,
                role: e.target.value
              }))
            }
            style={{ flex: '1 1 150px' }}
          >

            <option value="">All Roles</option>

            {[
              'citizen',
              'police',
              'transport_agency',
              'emergency_services',
              'admin'
            ].map(r => (
              <option key={r}>{r}</option>
            ))}

          </select>

          <select
            className="input"
            value={filters.action}
            onChange={e =>
              setFilters(p => ({
                ...p,
                action: e.target.value
              }))
            }
            style={{ flex: '1 1 150px' }}
          >

            <option value="">All Actions</option>

            {[
              'LOGIN',
              'CREATE',
              'UPDATE',
              'DELETE'
            ].map(a => (
              <option key={a}>{a}</option>
            ))}

          </select>

          <button
            className="btn btn-ghost btn-sm"
            onClick={fetchLogs}
          >
            🔄
          </button>

        </div>

      </div>

      {loading ? (

        <div className="loading-block">
          <div className="spinner" />
        </div>

      ) : (

        <div className="table-wrap">

          <table>

            <thead>
              <tr>
                <th>Time</th>
                <th>User</th>
                <th>Role</th>
                <th>Action</th>
                <th>Entity</th>
                <th>IP</th>
              </tr>
            </thead>

            <tbody>

              {logs.length === 0 ? (

                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: 'center',
                      padding: '2rem',
                      color: 'var(--text-3)'
                    }}
                  >
                    No audit logs found
                  </td>
                </tr>

              ) : (

                logs.map((l, i) => (

                  <tr key={l.id || i}>

                    <td
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.75rem',
                        color: 'var(--text-3)',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {fmtDateTime(l.timestamp)}
                    </td>

                    <td
                      style={{
                        fontWeight: 600,
                        fontSize: '0.855rem'
                      }}
                    >
                      {l.userName || '—'}
                    </td>

                    <td>
                      <span
                        style={{
                          color:
                            ROLE_COLORS[l.userRole] ||
                            'var(--text-2)',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          textTransform: 'uppercase'
                        }}
                      >
                        {l.userRole}
                      </span>
                    </td>

                    <td>
                      <span
                        style={{
                          color:
                            ACTION_COLORS[l.action] ||
                            'var(--text-2)',
                          fontWeight: 700,
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.78rem'
                        }}
                      >
                        {l.action}
                      </span>
                    </td>

                    <td
                      style={{
                        fontSize: '0.82rem',
                        color: 'var(--text-2)'
                      }}
                    >
                      {l.entity}

                      {l.entityId ? (
                        <span
                          style={{
                            color: 'var(--text-3)',
                            marginLeft: 4,
                            fontSize: '0.7rem'
                          }}
                        >
                          #{l.entityId?.slice(-6)}
                        </span>
                      ) : null}

                    </td>

                    <td
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.72rem',
                        color: 'var(--text-3)'
                      }}
                    >
                      {l.ip || '—'}
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      )}

    </div>
  );
}