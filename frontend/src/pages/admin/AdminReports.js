// frontend/src/pages/admin/AdminReports.js
import React, { useState } from 'react';
import api from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import { downloadCSV } from '../../utils/helpers';

const TT = { background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text-1)', fontSize:12 };

export default function AdminReports() {
  const [reportType, setReportType] = useState('traffic');
  const [from, setFrom] = useState(() => new Date(Date.now() - 7*24*3600000).toISOString().split('T')[0]);
  const [to, setTo]     = useState(() => new Date().toISOString().split('T')[0]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/reports?type=${reportType}&from=${from}&to=${to}`);
      setReport(data.data);
      toast.success('Report generated');
    } catch (_) { toast.error('Failed to generate report'); }
    finally { setLoading(false); }
  };

  const exportCSV = () => {
    if (!report) return;
    if (reportType === 'traffic' && report.traffic) {
      downloadCSV(report.traffic.map(r=>({ Date:r.date, AvgSpeed:r.avgSpeed?.toFixed(1), AvgVehicles:r.avgVehicles?.toFixed(0), Congestion:r.avgCongestion?.toFixed(1) })), 'traffic_report');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">📈 Report Generation</h1><p className="page-sub">Generate and export system reports</p></div>
      </div>

      <div className="card">
        <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', alignItems:'flex-end' }}>
          <div style={{ flex:'1 1 150px' }}>
            <label>Report Type</label>
            <select className="input" value={reportType} onChange={e=>setReportType(e.target.value)}>
              {['traffic','incidents','buses'].map(t=><option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)} Report</option>)}
            </select>
          </div>
          <div style={{ flex:'1 1 140px' }}><label>From</label><input className="input" type="date" value={from} onChange={e=>setFrom(e.target.value)} /></div>
          <div style={{ flex:'1 1 140px' }}><label>To</label><input className="input" type="date" value={to} onChange={e=>setTo(e.target.value)} /></div>
          <button className="btn btn-primary" onClick={generate} disabled={loading} style={{ flexShrink:0 }}>
            {loading ? <><span className="spinner" style={{ width:14, height:14, borderWidth:2 }} /> Generating…</> : '📊 Generate'}
          </button>
          {report && <button className="btn btn-ghost btn-sm" onClick={exportCSV} style={{ flexShrink:0 }}>⬇ Export CSV</button>}
        </div>
      </div>

      {report && (
        <div style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
          <div className="card">
            <div style={{ fontSize:'0.72rem', fontWeight:700, color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:'0.5rem' }}>
              Report Period: {report.periodFrom ? new Date(report.periodFrom).toLocaleDateString() : from} → {report.periodTo ? new Date(report.periodTo).toLocaleDateString() : to}
            </div>
          </div>

          {reportType === 'traffic' && report.traffic?.length > 0 && (
            <div className="card">
              <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.82rem', color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:'1.25rem' }}>
                Daily Traffic Summary
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={report.traffic}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" tick={{ fill:'var(--text-3)', fontSize:11 }} />
                  <YAxis tick={{ fill:'var(--text-3)', fontSize:11 }} />
                  <Tooltip contentStyle={TT} />
                  <Bar dataKey="avgSpeed" fill="#00e5ff" radius={[4,4,0,0]} name="Avg Speed" />
                  <Bar dataKey="avgCongestion" fill="#f43f5e" radius={[4,4,0,0]} name="Congestion" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {reportType === 'incidents' && report.incidents?.length > 0 && (
            <div className="card" style={{ padding:0 }}>
              <div className="card-header">Incidents Breakdown</div>
              <div className="table-wrap" style={{ border:'none' }}>
                <table>
                  <thead><tr><th>Type</th><th>Severity</th><th>Count</th></tr></thead>
                  <tbody>
                    {report.incidents.map((r,i)=>(
                      <tr key={i}><td style={{ fontWeight:600 }}>{r.type}</td><td style={{ color:r.severity==='CRITICAL'?'var(--danger)':r.severity==='HIGH'?'var(--warning)':'var(--text-1)', fontWeight:700, textTransform:'uppercase', fontSize:'0.8rem' }}>{r.severity}</td><td style={{ fontFamily:'var(--font-mono)', fontWeight:700 }}>{r.count}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {!report && !loading && (
        <div className="card empty-state"><div className="icon">📊</div><p>Configure options above and click Generate to create a report</p></div>
      )}
    </div>
  );
}