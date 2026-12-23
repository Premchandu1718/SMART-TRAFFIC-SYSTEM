// frontend/src/pages/admin/AdminUsers.js

import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { fmtDateTime, downloadCSV } from '../../utils/helpers';

const ROLE_COLORS = {
  citizen: 'var(--success)',
  police: 'var(--info)',
  transport_agency: 'var(--warning)',
  emergency_services: 'var(--danger)',
  admin: 'var(--secondary)'
};

export default function AdminUsers() {

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    role: '',
    isActive: '',
    search: ''
  });

  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'citizen',
    department: ''
  });

  const [saving, setSaving] = useState(false);

  // Fetch users
  const fetchUsers = useCallback(async () => {

    setLoading(true);

    try {

      const p = new URLSearchParams(
        Object.fromEntries(
          Object.entries(filters).filter(([, v]) => v)
        )
      );

      const { data } = await api.get(`/admin/users?${p}`);

      setUsers(
        Array.isArray(data.data?.data)
          ? data.data.data
          : []
      );

    } catch (_) {
      // Preserve existing error handling
    } finally {
      setLoading(false);
    }

  }, [filters]);

  // Fetch users whenever filters change
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Create new user
  const handleAdd = async (e) => {

    e.preventDefault();
    setSaving(true);

    try {

      const { data } = await api.post('/admin/users', form);

      setUsers(prev => [data.data, ...prev]);

      setShowAdd(false);

      setForm({
        name: '',
        email: '',
        password: '',
        role: 'citizen',
        department: ''
      });

      toast.success('User created');

    } catch (err) {

      toast.error(err.response?.data?.error || 'Failed');

    } finally {
      setSaving(false);
    }
  };

  // Activate / Deactivate user
  const toggleActive = async (id, isActive) => {

    try {

      await api.put(`/admin/users/${id}`, {
        isActive: !isActive
      });

      setUsers(prev =>
        prev.map(u =>
          u.id === id
            ? { ...u, isActive: !isActive }
            : u
        )
      );

      toast.success(
        `User ${!isActive ? 'activated' : 'deactivated'}`
      );

    } catch (_) {
      toast.error('Update failed');
    }
  };

  // Change user role
  const changeRole = async (id, role) => {

    try {

      await api.put(`/admin/users/${id}`, { role });

      setUsers(prev =>
        prev.map(u =>
          u.id === id
            ? { ...u, role }
            : u
        )
      );

      toast.success('Role updated');

    } catch (_) {
      toast.error('Update failed');
    }
  };

  return (
    <div className="page">

      <div className="page-header">

        <div>
          <h1 className="page-title">👥 User Management</h1>
          <p className="page-sub">
            {users.length} users loaded
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>

          <button
            className="btn btn-ghost btn-sm"
            onClick={() =>
              downloadCSV(
                users.map(u => ({
                  Name: u.name,
                  Email: u.email,
                  Role: u.role,
                  Active: u.isActive,
                  Created: u.createdAt
                })),
                'users'
              )
            }
          >
            ⬇ Export
          </button>

          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowAdd(s => !s)}
          >
            + Add User
          </button>

        </div>

      </div>

      {showAdd && (

        <div className="card">

          <div
            style={{
              fontWeight: 700,
              marginBottom: '0.75rem',
              fontFamily: 'var(--font-display)'
            }}
          >
            Create New User
          </div>

          <form
            onSubmit={handleAdd}
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fill,minmax(180px,1fr))',
              gap: '0.75rem',
              alignItems: 'end'
            }}
          >

            {[
              ['name', 'Name', 'Full Name'],
              ['email', 'Email', 'user@example.com'],
              ['password', 'Password', 'min 6 chars'],
              ['department', 'Department', '(optional)']
            ].map(([k, l, p]) => (

              <div key={k}>

                <label>{l}</label>

                <input
                  className="input"
                  type={k === 'password' ? 'password' : 'text'}
                  placeholder={p}
                  value={form[k]}
                  onChange={e =>
                    setForm(pr => ({
                      ...pr,
                      [k]: e.target.value
                    }))
                  }
                  required={k !== 'department'}
                />

              </div>

            ))}

            <div>

              <label>Role</label>

              <select
                className="input"
                value={form.role}
                onChange={e =>
                  setForm(pr => ({
                    ...pr,
                    role: e.target.value
                  }))
                }
              >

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

            </div>

            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={saving}
              style={{ justifyContent: 'center' }}
            >

              {saving ? (

                <span
                  className="spinner"
                  style={{
                    width: 14,
                    height: 14,
                    borderWidth: 2
                  }}
                />

              ) : 'Create'}

            </button>

          </form>

        </div>

      )}

      <div
        className="card"
        style={{ padding: '0.75rem 1rem' }}
      >

        <div
          style={{
            display: 'flex',
            gap: '0.75rem',
            flexWrap: 'wrap',
            alignItems: 'flex-end'
          }}
        >

          <div style={{ flex: '1 1 200px' }}>

            <input
              className="input"
              placeholder="Search name or email…"
              value={filters.search}
              onChange={e =>
                setFilters(p => ({
                  ...p,
                  search: e.target.value
                }))
              }
            />

          </div>

          <div style={{ flex: '1 1 150px' }}>

            <select
              className="input"
              value={filters.role}
              onChange={e =>
                setFilters(p => ({
                  ...p,
                  role: e.target.value
                }))
              }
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

          </div>

          <div style={{ flex: '1 1 120px' }}>

            <select
              className="input"
              value={filters.isActive}
              onChange={e =>
                setFilters(p => ({
                  ...p,
                  isActive: e.target.value
                }))
              }
            >

              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>

            </select>

          </div>

        </div>

      </div>

      <div className="table-wrap">

        <table>

          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td
                  colSpan={6}
                  style={{
                    textAlign: 'center',
                    padding: '2rem',
                    color: 'var(--text-3)'
                  }}
                >
                  Loading…
                </td>
              </tr>

            ) : users.length === 0 ? (

              <tr>
                <td
                  colSpan={6}
                  style={{
                    textAlign: 'center',
                    padding: '2rem',
                    color: 'var(--text-3)'
                  }}
                >
                  No users found
                </td>
              </tr>

            ) : (

              users.map(u => (

                <tr key={u.id}>

                  <td style={{ fontWeight: 600 }}>
                    {u.name}
                  </td>

                  <td
                    style={{
                      color: 'var(--text-2)',
                      fontSize: '0.82rem'
                    }}
                  >
                    {u.email}
                  </td>

                  <td>

                    <select
                      className="input"
                      value={u.role}
                      onChange={e =>
                        changeRole(u.id, e.target.value)
                      }
                      style={{
                        padding: '2px 6px',
                        fontSize: '0.75rem',
                        width: 'auto',
                        color:
                          ROLE_COLORS[u.role] ||
                          'var(--text-1)',
                        background: 'transparent',
                        border: 'none',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >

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

                  </td>

                  <td>

                    <span
                      style={{
                        color: u.isActive
                          ? 'var(--success)'
                          : 'var(--text-3)',
                        fontWeight: 700,
                        fontSize: '0.75rem'
                      }}
                    >

                      <span
                        className="dot"
                        style={{
                          background: u.isActive
                            ? 'var(--success)'
                            : 'var(--text-3)',
                          marginRight: 4,
                          verticalAlign: 'middle'
                        }}
                      />

                      {u.isActive ? 'Active' : 'Inactive'}

                    </span>

                  </td>

                  <td
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-3)'
                    }}
                  >
                    {u.lastLogin
                      ? fmtDateTime(u.lastLogin)
                      : 'Never'}
                  </td>

                  <td>

                    <button
                      className={`btn btn-sm ${
                        u.isActive
                          ? 'btn-danger'
                          : 'btn-success'
                      }`}
                      style={{
                        fontSize: '0.72rem',
                        padding: '2px 8px'
                      }}
                      onClick={() =>
                        toggleActive(u.id, u.isActive)
                      }
                    >
                      {u.isActive
                        ? 'Deactivate'
                        : 'Activate'}
                    </button>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}