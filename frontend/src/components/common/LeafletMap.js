/* eslint-disable react-hooks/exhaustive-deps */
// frontend/src/components/common/LeafletMap.js
import React, { useEffect, useRef } from 'react';

const CONGESTION_COLORS = { free:'#10b981', moderate:'#f59e0b', heavy:'#f97316', severe:'#f43f5e' };
// IncidentType and EmergencyVehicleType enums serialize uppercase (e.g. "ACCIDENT",
// "FIRE_TRUCK") — keyed uppercase here to match, then looked up case-insensitively.
const INCIDENT_ICONS    = { ACCIDENT:'💥', BREAKDOWN:'🔧', ROAD_CLOSURE:'🚧', FLOODING:'🌊', FIRE:'🔥', MEDICAL:'🏥', PROTEST:'📢', CONSTRUCTION:'🏗️', POTHOLE:'🕳️', SIGNAL_FAULT:'🚦', OTHER:'⚠️' };
const VEHICLE_ICONS     = { AMBULANCE:'🚑', FIRE_TRUCK:'🚒', POLICE_CAR:'🚔', RESCUE_UNIT:'🚁' };
const BUS_STATUS_COLORS = { active:'#10b981', delayed:'#f59e0b', breakdown:'#f43f5e', maintenance:'#94a3b8' };

export default function LeafletMap({
  sensors=[], incidents=[], vehicles=[], buses=[], officers=[],
  signals=[], routePolyline=null,
  center=[17.385,78.4867], zoom=12, height='480px',
  onSensorClick, onIncidentClick, onBusClick,
}) {
  const containerRef = useRef(null);
  const mapRef       = useRef(null);
  const LRef         = useRef(null);
  const layersRef    = useRef({ sensors:[], incidents:[], vehicles:[], buses:[], officers:[], signals:[], route:null });

  // Initialize map once
  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      if (!containerRef.current || mapRef.current) return;
      const L = await import('leaflet');
      await import('leaflet/dist/leaflet.css');
      if (cancelled) return;
      LRef.current = L;
      const container = containerRef.current;
      // Fix: delete _leaflet_id to prevent "already initialized" error
      if (container._leaflet_id) delete container._leaflet_id;
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });
      const map = L.map(container, { center, zoom, zoomControl:true });
      mapRef.current = map;
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution:'© OpenStreetMap © CartoDB', subdomains:'abcd', maxZoom:19,
      }).addTo(map);
    };
    init();
    return () => {
      cancelled = true;
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  }, []);

  // Sensor markers
  useEffect(() => {
    const L=LRef.current; const map=mapRef.current;
    if (!L||!map||!sensors.length) return;
    layersRef.current.sensors.forEach(m=>m.remove());
    layersRef.current.sensors=[];
    sensors.forEach(s => {
      const {lat,lng}=s.location?.coordinates||{};
      if (!lat||!lng) return;
      const color=CONGESTION_COLORS[s.metrics?.congestionLevel]||'#64748b';
      const score=s.metrics?.congestionScore||0;
      const icon=L.divIcon({ className:'', html:`<div style="width:34px;height:34px;border-radius:50%;background:${color}22;border:2px solid ${color};display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:${color};font-family:monospace;cursor:pointer;">${score}</div>`, iconSize:[34,34], iconAnchor:[17,17] });
      const marker=L.marker([lat,lng],{icon}).addTo(map);
      marker.bindPopup(`<b>${s.location?.name}</b><hr/>🚗 ${s.metrics?.vehicleCount||0}<br/>⚡ ${s.metrics?.averageSpeed||0} km/h`);
      if (onSensorClick) marker.on('click',()=>onSensorClick(s));
      layersRef.current.sensors.push(marker);
    });
  }, [sensors]);

  // Incident markers
  useEffect(() => {
    const L=LRef.current; const map=mapRef.current;
    if (!L||!map) return;
    layersRef.current.incidents.forEach(m=>m.remove());
    layersRef.current.incidents=[];
    incidents.forEach(inc => {
      const {lat,lng}=inc.location?.coordinates||{};
      if (!lat||!lng) return;
      const icon=L.divIcon({ className:'', html:`<div style="font-size:22px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.7));cursor:pointer;">${INCIDENT_ICONS[(inc.type||'').toUpperCase()]||'⚠️'}</div>`, iconSize:[30,30], iconAnchor:[15,15] });
      const marker=L.marker([lat,lng],{icon}).addTo(map);
      marker.bindPopup(`<b>${(inc.type||'').replace(/_/g,' ').toUpperCase()}</b><br/>📍 ${inc.location?.name}<br/>🔴 ${inc.severity}`);
      if (onIncidentClick) marker.on('click',()=>onIncidentClick(inc));
      layersRef.current.incidents.push(marker);
    });
  }, [incidents]);

  // Vehicle markers
  useEffect(() => {
    const L=LRef.current; const map=mapRef.current;
    if (!L||!map) return;
    layersRef.current.vehicles.forEach(m=>m.remove());
    layersRef.current.vehicles=[];
    vehicles.forEach(v => {
      const coords=v.currentLocation?.coordinates||v;
      const lat=coords.lat; const lng=coords.lng;
      if (!lat||!lng) return;
      const icon=L.divIcon({ className:'', html:`<div style="font-size:24px;cursor:pointer;">${VEHICLE_ICONS[(v.type||'').toUpperCase()]||'🚨'}</div>`, iconSize:[30,30], iconAnchor:[15,15] });
      const marker=L.marker([lat,lng],{icon}).addTo(map);
      marker.bindPopup(`<b>${v.callSign||v.vehicleId}</b><br/>${(v.type||'').replace(/_/g,' ')}<br/>Status: ${v.status}<br/>Speed: ${v.speed||0} km/h`);
      layersRef.current.vehicles.push(marker);
    });
  }, [vehicles]);

  // Bus markers
  useEffect(() => {
    const L=LRef.current; const map=mapRef.current;
    if (!L||!map) return;
    layersRef.current.buses.forEach(m=>m.remove());
    layersRef.current.buses=[];
    buses.forEach(b => {
      const lat=b.currentLocation?.lat||b.currentLat; const lng=b.currentLocation?.lng||b.currentLng;
      if (!lat||!lng) return;
      const pct=Math.round(((b.currentPassengers||0)/(b.capacityTotal||50))*100);
      const col=pct>=80?'#f43f5e':pct>=60?'#f59e0b':'#10b981';
      const bColor=BUS_STATUS_COLORS[(b.status||'').toLowerCase()]||'#10b981';
      const icon=L.divIcon({ className:'', html:`<div style="width:30px;height:30px;border-radius:7px;background:${bColor}22;border:2px solid ${bColor};display:flex;align-items:center;justify-content:center;font-size:15px;cursor:pointer;">🚌</div>`, iconSize:[30,30], iconAnchor:[15,15] });
      const marker=L.marker([lat,lng],{icon}).addTo(map);
      marker.bindPopup(`<b>${b.busId}</b><br/>👥 ${b.currentPassengers||0}/${b.capacityTotal||50} (<span style="color:${col}">${pct}%</span>)<br/>⚡ ${b.currentSpeed||0} km/h`);
      if (onBusClick) marker.on('click',()=>onBusClick(b));
      layersRef.current.buses.push(marker);
    });
  }, [buses]);

  // Officer markers
  useEffect(() => {
    const L=LRef.current; const map=mapRef.current;
    if (!L||!map) return;
    layersRef.current.officers.forEach(m=>m.remove());
    layersRef.current.officers=[];
    officers.forEach(o => {
      const lat=o.currentLocation?.lat||o.lat;
      const lng=o.currentLocation?.lng||o.lng;
      if (!lat||!lng) return;
      const icon=L.divIcon({ className:'', html:`<div style="font-size:20px;cursor:pointer;">👮</div>`, iconSize:[24,24], iconAnchor:[12,12] });
      const marker=L.marker([lat,lng],{icon}).addTo(map);
      marker.bindPopup(`<b>${o.name||o.badge}</b><br/>${o.rank||''}<br/>${o.status}`);
      layersRef.current.officers.push(marker);
    });
  }, [officers]);

  // Signal markers
  useEffect(() => {
    const L=LRef.current; const map=mapRef.current;
    if (!L||!map||!signals.length) return;
    layersRef.current.signals.forEach(m=>m.remove());
    layersRef.current.signals=[];
    signals.forEach(sig => {
      const lat=sig.location?.coordinates?.lat;
      const lng=sig.location?.coordinates?.lng;
      if (!lat||!lng) return;
      const color={green:'#10b981',red:'#f43f5e',yellow:'#f59e0b'}[sig.currentPhase]||'#94a3b8';
      const icon=L.divIcon({ className:'', html:`<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2px solid rgba(255,255,255,0.3);box-shadow:0 0 6px ${color};"></div>`, iconSize:[14,14], iconAnchor:[7,7] });
      const marker=L.marker([lat,lng],{icon}).addTo(map);
      marker.bindPopup(`<b>${sig.name}</b><br/>Phase: <b style="color:${color}">${sig.currentPhase?.toUpperCase()}</b>${sig.isOverridden?'<br/>⚠️ OVERRIDDEN':''}`);
      layersRef.current.signals.push(marker);
    });
  }, [signals]);

  // Route polyline
  useEffect(() => {
    const L=LRef.current; const map=mapRef.current;
    if (!L||!map) return;
    if (layersRef.current.route) { layersRef.current.route.remove(); layersRef.current.route=null; }
    if (!routePolyline?.length) return;
    const line=L.polyline(routePolyline.map(c=>[c[1],c[0]]),{ color:'#00e5ff', weight:4, opacity:0.85 }).addTo(map);
    layersRef.current.route=line;
    map.fitBounds(line.getBounds(),{ padding:[40,40] });
  }, [routePolyline]);

  return (
    <div style={{ height, width:'100%', borderRadius:'var(--radius)', overflow:'hidden', border:'1px solid var(--border)' }}>
      <div ref={containerRef} style={{ height:'100%', width:'100%' }} />
    </div>
  );
}
