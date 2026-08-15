// frontend/src/components/common/ErrorBoundary.js
import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, info) { console.error('ErrorBoundary caught:', error, info); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="card" style={{ textAlign:'center', padding:'2.5rem', borderColor:'var(--danger)' }}>
          <div style={{ fontSize:'2.5rem', marginBottom:'0.75rem' }}>⚠️</div>
          <h3 style={{ fontFamily:'var(--font-display)', color:'var(--danger)', marginBottom:'0.5rem' }}>Something went wrong</h3>
          <p style={{ color:'var(--text-2)', fontSize:'0.875rem', marginBottom:'1.25rem' }}>
            {this.state.error?.message || 'An unexpected error occurred'}
          </p>
          <button className="btn btn-ghost btn-sm" onClick={() => this.setState({ hasError: false, error: null })}>
            ↺ Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
