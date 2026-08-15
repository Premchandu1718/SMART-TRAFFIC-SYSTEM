// frontend/src/App.js
import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import DashboardLayout from './components/common/DashboardLayout';
import { PageLoader } from './components/common/LoadingSkeleton';
import { ROLE_META } from './utils/helpers';

// ── Lazy-loaded pages ──────────────────────────────────────────────────────
// Auth
const LoginPage    = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const NotFound     = lazy(() => import('./pages/NotFound'));

// Citizen
const CitizenHome        = lazy(() => import('./pages/citizen/CitizenHome'));
const CitizenMap         = lazy(() => import('./pages/citizen/CitizenMap'));
const CitizenRoutePlanner= lazy(() => import('./pages/citizen/CitizenRoutePlanner'));
const CitizenBusTracking = lazy(() => import('./pages/citizen/CitizenBusTracking'));
const CitizenTickets     = lazy(() => import('./pages/citizen/CitizenTickets'));
const CitizenParking     = lazy(() => import('./pages/citizen/CitizenParking'));
const CitizenAlerts      = lazy(() => import('./pages/citizen/CitizenAlerts'));

// Police
const PoliceCommandCenter = lazy(() => import('./pages/police/PoliceCommandCenter'));
const PoliceHeatmap       = lazy(() => import('./pages/police/PoliceHeatmap'));
const PoliceIncidents     = lazy(() => import('./pages/police/PoliceIncidents'));
const PoliceSignals       = lazy(() => import('./pages/police/PoliceSignals'));
const PoliceOfficers      = lazy(() => import('./pages/police/PoliceOfficers'));
const PoliceAnalytics     = lazy(() => import('./pages/police/PoliceAnalytics'));

// Transport
const TransportOverview    = lazy(() => import('./pages/transport/TransportOverview'));
const TransportFleet       = lazy(() => import('./pages/transport/TransportFleet'));
const TransportRoutes      = lazy(() => import('./pages/transport/TransportRoutes'));
const TransportDrivers     = lazy(() => import('./pages/transport/TransportDrivers'));
const TransportSchedule    = lazy(() => import('./pages/transport/TransportSchedule'));
const TransportPassengers  = lazy(() => import('./pages/transport/TransportPassengers'));

// Emergency
const EmergencyDispatch   = lazy(() => import('./pages/emergency/EmergencyDispatch'));
const EmergencyVehicles   = lazy(() => import('./pages/emergency/EmergencyVehicles'));
const EmergencyIncidents  = lazy(() => import('./pages/emergency/EmergencyIncidents'));
const EmergencyHospitals  = lazy(() => import('./pages/emergency/EmergencyHospitals'));
const EmergencyCorridor   = lazy(() => import('./pages/emergency/EmergencyCorridor'));

// Admin
const AdminCommandCenter = lazy(() => import('./pages/admin/AdminCommandCenter'));
const AdminUsers         = lazy(() => import('./pages/admin/AdminUsers'));
const AdminDevices       = lazy(() => import('./pages/admin/AdminDevices'));
const AdminReports       = lazy(() => import('./pages/admin/AdminReports'));
const AdminAuditLog      = lazy(() => import('./pages/admin/AdminAuditLog'));

// ── Guards ─────────────────────────────────────────────────────────────────
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_META[user.role]?.path || '/login'} replace />;
  }
  return children;
}

function RoleRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_META[user.role]?.path || '/login'} replace />;
}

// ── App ─────────────────────────────────────────────────────────────────────
function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/"         element={<RoleRedirect />} />

        {/* Dashboard shell */}
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>

          {/* Citizen */}
          <Route path="/citizen"         element={<ProtectedRoute allowedRoles={['citizen','admin']}><CitizenHome /></ProtectedRoute>} />
          <Route path="/citizen/map"     element={<ProtectedRoute allowedRoles={['citizen','admin']}><CitizenMap /></ProtectedRoute>} />
          <Route path="/citizen/routes"  element={<ProtectedRoute allowedRoles={['citizen','admin']}><CitizenRoutePlanner /></ProtectedRoute>} />
          <Route path="/citizen/buses"   element={<ProtectedRoute allowedRoles={['citizen','admin']}><CitizenBusTracking /></ProtectedRoute>} />
          <Route path="/citizen/tickets" element={<ProtectedRoute allowedRoles={['citizen','admin']}><CitizenTickets /></ProtectedRoute>} />
          <Route path="/citizen/parking" element={<ProtectedRoute allowedRoles={['citizen','admin']}><CitizenParking /></ProtectedRoute>} />
          <Route path="/citizen/alerts"  element={<ProtectedRoute allowedRoles={['citizen','admin']}><CitizenAlerts /></ProtectedRoute>} />

          {/* Police */}
          <Route path="/police"           element={<ProtectedRoute allowedRoles={['police','admin']}><PoliceCommandCenter /></ProtectedRoute>} />
          <Route path="/police/heatmap"   element={<ProtectedRoute allowedRoles={['police','admin']}><PoliceHeatmap /></ProtectedRoute>} />
          <Route path="/police/incidents" element={<ProtectedRoute allowedRoles={['police','admin']}><PoliceIncidents /></ProtectedRoute>} />
          <Route path="/police/signals"   element={<ProtectedRoute allowedRoles={['police','admin']}><PoliceSignals /></ProtectedRoute>} />
          <Route path="/police/officers"  element={<ProtectedRoute allowedRoles={['police','admin']}><PoliceOfficers /></ProtectedRoute>} />
          <Route path="/police/analytics" element={<ProtectedRoute allowedRoles={['police','admin']}><PoliceAnalytics /></ProtectedRoute>} />

          {/* Transport */}
          <Route path="/transport"            element={<ProtectedRoute allowedRoles={['transport_agency','admin']}><TransportOverview /></ProtectedRoute>} />
          <Route path="/transport/fleet"      element={<ProtectedRoute allowedRoles={['transport_agency','admin']}><TransportFleet /></ProtectedRoute>} />
          <Route path="/transport/routes"     element={<ProtectedRoute allowedRoles={['transport_agency','admin']}><TransportRoutes /></ProtectedRoute>} />
          <Route path="/transport/drivers"    element={<ProtectedRoute allowedRoles={['transport_agency','admin']}><TransportDrivers /></ProtectedRoute>} />
          <Route path="/transport/schedule"   element={<ProtectedRoute allowedRoles={['transport_agency','admin']}><TransportSchedule /></ProtectedRoute>} />
          <Route path="/transport/passengers" element={<ProtectedRoute allowedRoles={['transport_agency','admin']}><TransportPassengers /></ProtectedRoute>} />

          {/* Emergency */}
          <Route path="/emergency"           element={<ProtectedRoute allowedRoles={['emergency_services','admin']}><EmergencyDispatch /></ProtectedRoute>} />
          <Route path="/emergency/vehicles"  element={<ProtectedRoute allowedRoles={['emergency_services','admin']}><EmergencyVehicles /></ProtectedRoute>} />
          <Route path="/emergency/incidents" element={<ProtectedRoute allowedRoles={['emergency_services','admin']}><EmergencyIncidents /></ProtectedRoute>} />
          <Route path="/emergency/hospitals" element={<ProtectedRoute allowedRoles={['emergency_services','admin']}><EmergencyHospitals /></ProtectedRoute>} />
          <Route path="/emergency/corridor"  element={<ProtectedRoute allowedRoles={['emergency_services','admin']}><EmergencyCorridor /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin"          element={<ProtectedRoute allowedRoles={['admin']}><AdminCommandCenter /></ProtectedRoute>} />
          <Route path="/admin/users"    element={<ProtectedRoute allowedRoles={['admin']}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/devices"  element={<ProtectedRoute allowedRoles={['admin']}><AdminDevices /></ProtectedRoute>} />
          <Route path="/admin/reports"  element={<ProtectedRoute allowedRoles={['admin']}><AdminReports /></ProtectedRoute>} />
          <Route path="/admin/audit"    element={<ProtectedRoute allowedRoles={['admin']}><AdminAuditLog /></ProtectedRoute>} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              style: { background:'var(--bg-card)', color:'var(--text-1)', border:'1px solid var(--border)', fontFamily:'var(--font-body)', fontSize:'0.875rem' },
              success: { iconTheme:{ primary:'#10b981', secondary:'#fff' } },
              error:   { iconTheme:{ primary:'#f43f5e', secondary:'#fff' } },
              duration: 3500,
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
