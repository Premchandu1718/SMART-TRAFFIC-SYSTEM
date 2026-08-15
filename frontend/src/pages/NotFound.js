// frontend/src/pages/NotFound.js
import React from 'react';
import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'1.25rem', background:'var(--bg)', textAlign:'center', padding:'2rem' }}>
      <div style={{ fontSize:'4rem', filter:'drop-shadow(0 0 20px rgba(0,229,255,0.4))' }}>🚦</div>
      <h1 style={{ fontFamily:'var(--font-mono)', fontSize:'3rem', fontWeight:800, color:'var(--primary)' }}>404</h1>
      <h2 style={{ fontFamily:'var(--font-display)', fontSize:'1.25rem', fontWeight:700 }}>Road Not Found</h2>
      <p style={{ color:'var(--text-2)', maxWidth:340, fontSize:'0.875rem' }}>This route doesn't exist in our traffic system. Navigate back to a valid destination.</p>
      <Link to="/" className="btn btn-primary">← Back to Dashboard</Link>
    </div>
  );
}
