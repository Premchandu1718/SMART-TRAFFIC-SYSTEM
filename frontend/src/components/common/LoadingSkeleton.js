// frontend/src/components/common/LoadingSkeleton.js
import React from 'react';

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="card" style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
      <div className="skeleton" style={{ height:14, width:'60%', borderRadius:4 }} />
      <div className="skeleton" style={{ height:32, width:'40%', borderRadius:4 }} />
      {Array.from({ length: lines - 2 }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height:12, width:`${70 - i*10}%`, borderRadius:4 }} />
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 5 }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{Array.from({ length: cols }).map((_, i) => <th key={i}><div className="skeleton" style={{ height:10, width:60, borderRadius:3 }} /></th>)}</tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r}>
              {Array.from({ length: cols }).map((_, c) => (
                <td key={c}><div className="skeleton" style={{ height:12, width:`${50 + Math.random()*40}%`, borderRadius:3 }} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SkeletonStats({ count = 4 }) {
  return (
    <div className="g4">
      {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} lines={2} />)}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="loading-block" style={{ height:'100%', minHeight:300 }}>
      <div className="spinner" />
      <span>Loading...</span>
    </div>
  );
}
