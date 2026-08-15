// frontend/src/pages/LoginPage.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const DEMO = [
  { role:'Citizen',  email:'citizen@demo.com',   color:'#10b981', icon:'👤' },
  { role:'Police',   email:'police@demo.com',    color:'#3b82f6', icon:'🚔' },
  { role:'Transport',email:'transport@demo.com', color:'#f59e0b', icon:'🚌' },
  { role:'Emergency',email:'emergency@demo.com', color:'#f43f5e', icon:'🚑' },
  { role:'Admin',    email:'admin@demo.com',     color:'#7c3aed', icon:'⚙️' },
];

export default function LoginPage() {
  const [form, setForm] = useState({ email:'', password:'' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const doLogin = async (email, password) => {
    setLoading(true);
    try {
      const user = await login(email, password);
      const routes = { citizen:'/citizen', police:'/police', transport_agency:'/transport', emergency_services:'/emergency', admin:'/admin' };
      toast.success(`Welcome back, ${user.name}!`);
      navigate(routes[user.role] || '/citizen');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={S.page}>
      <div style={S.container}>
        {/* Header */}
        <div style={S.header}>
          <div style={S.logo}>🚦</div>
          <h1 style={S.title}>SmartTraffic</h1>
          <p style={S.sub}>City Intelligence Platform v2.0</p>
        </div>

        {/* Demo buttons */}
        <div style={S.demoGrid}>
          <p style={S.demoLabel}>Quick Demo Login</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:'0.4rem' }}>
            {DEMO.map(d => (
              <button key={d.role} className="btn" onClick={() => doLogin(d.email, 'demo1234')} disabled={loading}
                style={{ flexDirection:'column', gap:4, padding:'0.5rem 0.2rem', background:`${d.color}12`, border:`1px solid ${d.color}30`, color:d.color, fontSize:'0.68rem', fontWeight:700, borderRadius:10 }}>
                <span style={{ fontSize:'1.2rem' }}>{d.icon}</span>{d.role}
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="card" style={{ padding:'1.5rem' }}>
          <form onSubmit={e => { e.preventDefault(); doLogin(form.email, form.password); }}>
            <div style={{ marginBottom:'1rem' }}>
              <label>Email Address</label>
              <input className="input" type="email" placeholder="you@example.com" value={form.email}
                onChange={e => setForm(p => ({ ...p, email:e.target.value }))} required autoFocus />
            </div>
            <div style={{ marginBottom:'1.25rem' }}>
              <label>Password</label>
              <input className="input" type="password" placeholder="••••••••" value={form.password}
                onChange={e => setForm(p => ({ ...p, password:e.target.value }))} required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{ width:'100%', justifyContent:'center', padding:'0.75rem', fontSize:'0.95rem' }}>
              {loading ? <><span className="spinner" style={{ width:16, height:16, borderWidth:2 }} /> Signing in…</> : 'Sign In'}
            </button>
          </form>
          <p style={{ textAlign:'center', marginTop:'1.25rem', fontSize:'0.855rem', color:'var(--text-2)' }}>
            No account? <Link to="/register" style={{ color:'var(--primary)', fontWeight:600, textDecoration:'none' }}>Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const S = {
  page: { minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', padding:'1.5rem' },
  container: { width:'100%', maxWidth:440 },
  header: { textAlign:'center', marginBottom:'1.5rem' },
  logo: { fontSize:'3rem', marginBottom:'0.5rem', filter:'drop-shadow(0 0 20px rgba(0,229,255,0.4))' },
  title: { fontSize:'1.8rem', fontFamily:'var(--font-display)', fontWeight:800, marginBottom:'0.25rem' },
  sub: { color:'var(--text-2)', fontSize:'0.875rem' },
  demoGrid: { marginBottom:'1.25rem' },
  demoLabel: { fontSize:'0.72rem', color:'var(--text-3)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:'0.5rem' },
};
