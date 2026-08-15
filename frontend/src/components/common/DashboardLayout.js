/* eslint-disable no-unused-vars */
// frontend/src/components/common/DashboardLayout.js
import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { SocketProvider } from '../../contexts/SocketContext';
import { IncidentProvider } from '../../contexts/IncidentContext';
import { AlertProvider } from '../../contexts/AlertContext';
import { BusProvider } from '../../contexts/BusContext';
import { VehicleProvider } from '../../contexts/VehicleContext';
import { SignalProvider } from '../../contexts/SignalContext';
import { NotificationProvider } from '../../contexts/NotificationContext';
import Navbar from './Navbar';
import { ROLE_META } from '../../utils/helpers';

const NAV_CONFIG = {
  citizen: [
    { path:'/citizen',         label:'Home',          icon:'🏠', exact:true },
    { path:'/citizen/map',     label:'Live Map',      icon:'🗺️' },
    { path:'/citizen/routes',  label:'Route Planner', icon:'🧭' },
    { path:'/citizen/buses',   label:'Bus Tracking',  icon:'🚌' },
    { path:'/citizen/tickets', label:'My Tickets',    icon:'🎫' },
    { path:'/citizen/parking', label:'Parking',       icon:'🅿️' },
    { path:'/citizen/alerts',  label:'Alerts',        icon:'🔔' },
  ],
  police: [
    { path:'/police',           label:'Command Center', icon:'📡', exact:true },
    { path:'/police/heatmap',   label:'Congestion Map', icon:'🔥' },
    { path:'/police/incidents', label:'Incidents',      icon:'⚠️' },
    { path:'/police/signals',   label:'Signal Control', icon:'🚦' },
    { path:'/police/officers',  label:'Officers',       icon:'👮' },
    { path:'/police/analytics', label:'Analytics',      icon:'📊' },
  ],
  transport_agency: [
    { path:'/transport',            label:'Overview',   icon:'📋', exact:true },
    { path:'/transport/fleet',      label:'Fleet Map',  icon:'🚌' },
    { path:'/transport/routes',     label:'Routes',     icon:'🗺️' },
    { path:'/transport/drivers',    label:'Drivers',    icon:'🧑‍✈️' },
    { path:'/transport/schedule',   label:'Schedule',   icon:'🕐' },
    { path:'/transport/passengers', label:'Analytics',  icon:'📊' },
  ],
  emergency_services: [
    { path:'/emergency',           label:'Dispatch',       icon:'🚨', exact:true },
    { path:'/emergency/vehicles',  label:'Vehicles',       icon:'🚑' },
    { path:'/emergency/incidents', label:'Incidents',      icon:'⚠️' },
    { path:'/emergency/hospitals', label:'Hospitals',      icon:'🏥' },
    { path:'/emergency/corridor',  label:'Green Corridor', icon:'🟢' },
  ],
  admin: [
    { path:'/admin',         label:'Command',    icon:'📊', exact:true },
    { path:'/admin/users',   label:'Users',      icon:'👥' },
    { path:'/admin/devices', label:'IoT Devices',icon:'📡' },
    { path:'/admin/reports', label:'Reports',    icon:'📈' },
    { path:'/admin/audit',   label:'Audit Log',  icon:'📋' },
    { path:'/citizen',       label:'City Map',   icon:'🗺️' },
  ],
};

function SidebarContent({ collapsed }) {
  const { user } = useAuth();
  const meta = ROLE_META[user?.role] || {};
  const navItems = NAV_CONFIG[user?.role] || [];

  return (
    <aside style={{ ...styles.sidebar, width: collapsed ? 64 : 240 }}>
      {/* Logo */}
      <div style={styles.logo}>
        <div style={{ ...styles.logoMark, background:`${meta.color}18`, borderColor:`${meta.color}30` }}>
          <span style={{ fontSize:'1.2rem' }}>🚦</span>
        </div>
        {!collapsed && (
          <div>
            <div style={styles.logoText}>SmartTraffic</div>
            <div style={{ fontSize:'0.63rem', fontWeight:700, padding:'2px 7px', borderRadius:20, display:'inline-block', marginTop:2, textTransform:'uppercase', letterSpacing:'0.06em', background:`${meta.color}18`, color:meta.color }}>
              {meta.label}
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={styles.nav}>
        {navItems.map(item => (
          <NavLink key={item.path} to={item.path} end={item.exact}
            style={({ isActive }) => ({
              ...styles.navItem,
              background: isActive ? `${meta.color}15` : 'transparent',
              borderLeft: `3px solid ${isActive ? meta.color : 'transparent'}`,
              color: isActive ? meta.color : 'var(--text-2)',
              justifyContent: collapsed ? 'center' : 'flex-start',
            })}
            title={collapsed ? item.label : undefined}>
            <span style={{ fontSize:'1.1rem', flexShrink:0 }}>{item.icon}</span>
            {!collapsed && <span style={{ fontSize:'0.855rem', fontWeight:500 }}>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={styles.sidebarFooter}>
        {!collapsed && (
          <div style={styles.userCard}>
            <div style={{ ...styles.avatar, background:`${meta.color}25`, color:meta.color }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:'0.82rem', fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.name}</div>
              <div style={{ fontSize:'0.72rem', color:'var(--text-2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.email}</div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

function LayoutContent() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div style={styles.root}>
      <SidebarContent collapsed={collapsed} />
      <div style={{ ...styles.main, marginLeft: collapsed ? 64 : 240 }}>
        <Navbar sidebarCollapsed={collapsed} onToggleSidebar={() => setCollapsed(c => !c)} />
        <main style={styles.content}><Outlet /></main>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  return (
    <SocketProvider>
      <IncidentProvider>
        <AlertProvider>
          <BusProvider>
            <VehicleProvider>
              <SignalProvider>
                <NotificationProvider>
                  <LayoutContent />
                </NotificationProvider>
              </SignalProvider>
            </VehicleProvider>
          </BusProvider>
        </AlertProvider>
      </IncidentProvider>
    </SocketProvider>
  );
}

const styles = {
  root: { display:'flex', minHeight:'100vh', background:'var(--bg)' },
  sidebar: { position:'fixed', top:0, left:0, height:'100vh', background:'var(--bg-card)', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', transition:'width 0.25s ease', zIndex:100, overflow:'hidden' },
  logo: { display:'flex', alignItems:'center', gap:'0.65rem', padding:'1rem 0.875rem', borderBottom:'1px solid var(--border)', minHeight:60 },
  logoMark: { width:38, height:38, borderRadius:9, border:'1px solid', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 },
  logoText: { fontFamily:'var(--font-display)', fontWeight:800, fontSize:'0.95rem' },
  nav: { flex:1, padding:'0.6rem 0.4rem', display:'flex', flexDirection:'column', gap:2, overflowY:'auto' },
  navItem: { display:'flex', alignItems:'center', gap:'0.6rem', padding:'0.55rem 0.75rem', borderRadius:8, textDecoration:'none', transition:'all 0.15s', whiteSpace:'nowrap' },
  sidebarFooter: { padding:'0.6rem', borderTop:'1px solid var(--border)' },
  userCard: { display:'flex', alignItems:'center', gap:'0.6rem', padding:'0.5rem 0.4rem', background:'var(--bg-surface)', borderRadius:9 },
  avatar: { width:30, height:30, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.82rem', flexShrink:0 },
  main: { flex:1, display:'flex', flexDirection:'column', minHeight:'100vh', transition:'margin-left 0.25s ease' },
  content: { flex:1, padding:'1.25rem', overflow:'auto' },
};
