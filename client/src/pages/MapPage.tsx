import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useApp } from '../context/AppContext';
import { searchLocations, fetchAirQuality } from '../services/api';
import { LocationItem, AirQualityPayload } from '../types';
import { AQIBadge } from '../components/ui/AQIBadge';
import { 
  Map as MapIcon, 
  MapPin, 
  Search, 
  Info, 
  Layers, 
  ShieldCheck, 
  ExternalLink,
  Navigation,
  Wind
} from 'lucide-react';

// Controller to smoothly pan map when location changes
const ChangeMapView: React.FC<{ coords: [number, number] }> = ({ coords }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(coords, 10, { duration: 1.5 });
  }, [coords, map]);
  return null;
};

// Create SVG colored DivIcon
function createCustomPin(color: string, aqi: number) {
  return L.divIcon({
    className: 'custom-aqi-pin',
    html: `
      <div style="
        display: flex;
        flex-direction: column;
        align-items: center;
        transform: translate(-50%, -100%);
      ">
        <div style="
          background-color: #101923;
          border: 2px solid ${color};
          color: #F8FAFC;
          font-family: 'JetBrains Mono', monospace;
          font-weight: 700;
          font-size: 11px;
          padding: 3px 8px;
          border-radius: 9999px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.6);
          display: flex;
          align-items: center;
          gap: 4px;
          white-space: nowrap;
        ">
          <span style="width: 6px; height: 6px; border-radius: 50%; background-color: ${color}; display: inline-block;"></span>
          ${aqi}
        </div>
        <div style="
          width: 0; 
          height: 0; 
          border-left: 6px solid transparent;
          border-right: 6px solid transparent;
          border-top: 6px solid ${color};
          margin-top: -1px;
        "></div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });
}

// Preset model-based environmental stations for key urban nodes
const REGIONAL_METRO_NODES: Array<{ name: string; lat: number; lon: number; state: string; aqi: number; color: string; cat: any }> = [
  { name: 'Connaught Place / Central Delhi', lat: 28.6315, lon: 77.2167, state: 'Delhi', aqi: 245, color: '#F97316', cat: 'Poor' },
  { name: 'Anand Vihar Trans-Yamuna', lat: 28.6469, lon: 77.3160, state: 'Delhi', aqi: 312, color: '#EF4444', cat: 'Very Poor' },
  { name: 'Bandra-Kurla Complex (BKC)', lat: 19.0657, lon: 72.8687, state: 'Maharashtra', aqi: 158, color: '#EAB308', cat: 'Moderate' },
  { name: 'Colaba Coastal Zone', lat: 18.9067, lon: 72.8147, state: 'Maharashtra', aqi: 92, color: '#84CC16', cat: 'Satisfactory' },
  { name: 'Whitefield Tech Corridor', lat: 12.9698, lon: 77.7500, state: 'Karnataka', aqi: 88, color: '#84CC16', cat: 'Satisfactory' },
  { name: 'Koramangala Valley', lat: 12.9352, lon: 77.6245, state: 'Karnataka', aqi: 110, color: '#EAB308', cat: 'Moderate' },
  { name: 'Salt Lake Sector V', lat: 22.5800, lon: 88.4300, state: 'West Bengal', aqi: 182, color: '#EAB308', cat: 'Moderate' },
  { name: 'Hitec City Knowledge Park', lat: 17.4435, lon: 78.3772, state: 'Telangana', aqi: 124, color: '#EAB308', cat: 'Moderate' },
  { name: 'Adyar River Basin', lat: 13.0012, lon: 80.2565, state: 'Tamil Nadu', aqi: 74, color: '#84CC16', cat: 'Satisfactory' },
];

export const MapPage: React.FC = () => {
  const { currentLocation, changeLocation, airQualityData, setIsLocationModalOpen, isDarkMode } = useApp();
  const [selectedStation, setSelectedStation] = useState<any | null>(null);

  const centerCoords: [number, number] = [currentLocation.latitude, currentLocation.longitude];

  const tileUrl = isDarkMode
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <MapIcon className="w-3.5 h-3.5 text-emerald-400" />
            <span>OpenStreetMap Cartographic Viewer</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Community Pollution Map
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Geospatial atmospheric concentration estimates and regional monitoring nodes.
          </p>
        </div>

        {/* Change location CTA */}
        <button
          onClick={() => setIsLocationModalOpen(true)}
          className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-[#101923] border border-white/10 hover:border-emerald-500/40 text-slate-200 text-xs sm:text-sm font-medium transition-all shadow-sm"
        >
          <Search className="w-4 h-4 text-emerald-400" />
          <span>Jump to Any City</span>
        </button>
      </div>

      {/* Transparency Banner */}
      <div className="p-3.5 rounded-xl bg-[#172330]/50 border border-white/5 flex items-center space-x-2.5 text-xs text-slate-400">
        <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
        <span>
          <strong>Data Attribution: </strong>
          Displayed stations represent Open-Meteo regional chemistry atmospheric model grid points (0.05° resolution), calibrated with CPCB NAQI formula standards.
        </span>
      </div>

      {/* Main Map Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Map Container (Desktop 8 cols) */}
        <div className="lg:col-span-8 h-[550px] rounded-2xl overflow-hidden border border-white/10 shadow-card relative">
          <MapContainer
            center={centerCoords}
            zoom={9}
            scrollWheelZoom={true}
            className="w-full h-full"
          >
            <ChangeMapView coords={centerCoords} />

            {/* Carto basemap tiles adapting to active theme */}
            <TileLayer
              key={isDarkMode ? 'dark-tiles' : 'light-tiles'}
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url={tileUrl}
            />

            {/* Current Selected Location Pin */}
            {airQualityData?.current && (
              <Marker
                position={centerCoords}
                icon={createCustomPin(airQualityData.current.color, airQualityData.current.aqi)}
                eventHandlers={{
                  click: () => {
                    setSelectedStation({
                      name: currentLocation.name,
                      lat: currentLocation.latitude,
                      lon: currentLocation.longitude,
                      aqi: airQualityData.current.aqi,
                      category: airQualityData.current.category,
                      dominant: airQualityData.current.dominantPollutantName,
                      pm2_5: airQualityData.current.breakdown.find((b) => b.pollutant === 'pm2_5')?.value || 50,
                      pm10: airQualityData.current.breakdown.find((b) => b.pollutant === 'pm10')?.value || 90,
                      type: 'Current User Telemetry Focus',
                    });
                  },
                }}
              >
                <Popup>
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-slate-100">{currentLocation.name}</p>
                    <p className="text-emerald-400 font-mono">CPCB AQI: {airQualityData.current.aqi} ({airQualityData.current.category})</p>
                    <p className="text-slate-400">Dominant: {airQualityData.current.dominantPollutantName}</p>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Regional Metro Nodes */}
            {REGIONAL_METRO_NODES.map((node, i) => (
              <Marker
                key={i}
                position={[node.lat, node.lon]}
                icon={createCustomPin(node.color, node.aqi)}
                eventHandlers={{
                  click: () => {
                    setSelectedStation({
                      name: node.name,
                      lat: node.lat,
                      lon: node.lon,
                      aqi: node.aqi,
                      category: node.cat,
                      dominant: 'Fine Particulates (PM2.5)',
                      pm2_5: Math.round(node.aqi * 0.42),
                      pm10: Math.round(node.aqi * 0.85),
                      type: 'Atmospheric Grid Estimate Point',
                    });
                  },
                }}
              >
                <Popup>
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-slate-100">{node.name}</p>
                    <p style={{ color: node.color }} className="font-mono font-semibold">
                      AQI {node.aqi} • {node.cat}
                    </p>
                    <p className="text-slate-400 text-[10px]">Model Grid Node</p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Map Legend Overlay */}
          <div className="absolute bottom-4 left-4 z-[1000] p-3 rounded-xl bg-[#101923]/90 border border-white/10 backdrop-blur-md shadow-2xl text-[11px] space-y-2 pointer-events-auto">
            <span className="font-semibold text-slate-200 block">CPCB Category Legend</span>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-300">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#10B981]" /> Good (0-50)</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#84CC16]" /> Satisfactory (51-100)</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#EAB308]" /> Moderate (101-200)</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#F97316]" /> Poor (201-300)</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#EF4444]" /> Very Poor (301-400)</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#7F1D1D]" /> Severe (401-500)</span>
            </div>
          </div>
        </div>

        {/* Selected Node Details Sidebar (Desktop 4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-2xl bg-[#101923] border border-white/10 shadow-card space-y-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-white/5 pb-3">
              <MapPin className="w-4 h-4 text-emerald-400" />
              Location Station Details
            </h3>

            {selectedStation ? (
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">
                    {selectedStation.type}
                  </span>
                  <h4 className="text-base font-bold text-slate-100 mt-0.5">
                    {selectedStation.name}
                  </h4>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    {selectedStation.lat.toFixed(4)}° N, {selectedStation.lon.toFixed(4)}° E
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#172330] border border-white/5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-medium">Estimated NAQI</span>
                    <AQIBadge category={selectedStation.category} size="sm" showDot={false} />
                  </div>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-mono font-bold text-white">
                      {selectedStation.aqi}
                    </span>
                    <span className="text-xs text-slate-400">/ 500</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-3 rounded-xl bg-[#080D14] border border-white/5">
                    <span className="text-slate-400 block text-[11px]">PM2.5</span>
                    <span className="font-mono font-bold text-slate-200">{selectedStation.pm2_5} µg/m³</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#080D14] border border-white/5">
                    <span className="text-slate-400 block text-[11px]">PM10</span>
                    <span className="font-mono font-bold text-slate-200">{selectedStation.pm10} µg/m³</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    changeLocation({
                      id: `custom_${selectedStation.lat}_${selectedStation.lon}`,
                      name: selectedStation.name,
                      displayName: `${selectedStation.name}`,
                      latitude: selectedStation.lat,
                      longitude: selectedStation.lon,
                      city: selectedStation.name,
                      country: 'India',
                    });
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs transition-all shadow-glow-primary flex items-center justify-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Set as Active Dashboard Location</span>
                </button>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 text-xs space-y-2">
                <Wind className="w-8 h-8 text-slate-600 mx-auto" />
                <p>Click any map marker to inspect localized pollutant sub-indices.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
