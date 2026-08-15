// frontend/src/pages/RegisterPage.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const ROLES = [
  { value:'citizen',            label:'👤 Citizen',          desc:'Maps, tickets, parking' },
  { value:'police',             label:'🚔 Traffic Police',   desc:'Incidents, signals, analytics' },
  { value:'transport_agency',   label:'🚌 Transport Agency', desc:'Buses, routes, passengers' },
  { value:'emergency_services', label:'🚑 Emergency',        desc:'Dispatch, vehicles, corridor' },
];

export default function RegisterPage() {
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'citizen', phone:'' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const set = (k,v) => setForm(p => ({ ...p, [k]:v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const user = await register(form);
      toast.success(`Welcome, ${user.name}!`);
      const routes = { citizen:'/citizen', police:'/police', transport_agency:'/transport', emergency_services:'/emergency' };
      navigate(routes[user.role] || '/citizen');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', padding:'1.5rem' }}>
      <div style={{ width:'100%', maxWidth:480 }}>
        <div style={{ textAlign:'center', marginBottom:'1.5rem' }}>
          <div style={{ fontSize:'2.5rem', marginBottom:'0.5rem' }}>🚦</div>
          <h1 style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:'1.6rem' }}>Create Account</h1>
          <p style={{ color:'var(--text-2)', fontSize:'0.875rem', marginTop:4 }}>Join SmartTraffic Management System</p>
        </div>
        <div className="card" style={{ padding:'1.75rem' }}>
          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            <div><label>Full Name</label><input className="input" placeholder="Arjun Sharma" value={form.name} onChange={e => set('name',e.target.value)} required /></div>
            <div><label>Email</label><input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email',e.target.value)} required /></div>
            <div><label>Phone</label><input className="input" placeholder="9876543210" value={form.phone} onChange={e => set('phone',e.target.value)} /></div>
            <div><label>Password</label><input className="input" type="password" placeholder="Min. 6 characters" value={form.password} onChange={e => set('password',e.target.value)} required /></div>
            <div>
              <label>Your Role</label>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.5rem', marginTop:6 }}>
                {ROLES.map(r => (
                  <button type="button" key={r.value} onClick={() => set('role',r.value)}
                    style={{ padding:'0.65rem 0.5rem', borderRadius:10, border:`2px solid ${form.role===r.value ? 'var(--primary)' : 'var(--border)'}`, background:form.role===r.value ? 'var(--primary-dim)' : 'var(--bg-surface)', cursor:'pointer', textAlign:'left', transition:'all 0.15s' }}>
                    <div style={{ fontWeight:700, fontSize:'0.82rem', color:form.role===r.value ? 'var(--primary)' : 'var(--text-1)' }}>{r.label}</div>
                    <div style={{ fontSize:'0.7rem', color:'var(--text-2)', marginTop:2 }}>{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width:'100%', justifyContent:'center', padding:'0.75rem', fontSize:'0.95rem', marginTop:4 }}>
              {loading ? <><span className="spinner" style={{ width:16, height:16, borderWidth:2 }} /> Creating…</> : 'Create Account'}
            </button>
          </form>
          <p style={{ textAlign:'center', marginTop:'1.25rem', fontSize:'0.855rem', color:'var(--text-2)' }}>
            Have an account? <Link to="/login" style={{ color:'var(--primary)', fontWeight:600, textDecoration:'none' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
