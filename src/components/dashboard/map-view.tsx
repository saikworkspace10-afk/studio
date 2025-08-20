'use client';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import type { Region, SiteKpi } from '@/types';
import L from 'leaflet';
import { useMemo, memo, useState, useEffect } from 'react';

const icon = L.icon({ iconUrl: "/marker-icon.png", iconSize: [25, 41], iconAnchor: [12, 41] });

interface MapViewProps {
  region: Region;
  sites: SiteKpi[];
}

const regionCenters: Record<Exclude<Region, 'All'>, { lat: number, lon: number, zoom: number }> = {
  Hyderabad_CBD: { lat: 17.385, lon: 78.4867, zoom: 12 },
  Bangalore_Koramangala: { lat: 12.9352, lon: 77.6245, zoom: 13 },
  Mumbai_BKC: { lat: 19.067, lon: 72.87, zoom: 13 },
  Delhi_CP: { lat: 28.6304, lon: 77.2177, zoom: 13 },
};

function ChangeView({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

const Markers = memo(function Markers({ sites }: { sites: SiteKpi[] }) {
  return (
    <>
      {sites.map(site => (
        <Marker key={site.site_id} position={[site.lat, site.lon]} icon={icon}>
          <Popup>
            <b>{site.site_id}</b><br/>
            PRB Utilization: {site.prb_util_percent.toFixed(1)}%<br/>
            {site.is_anomalous ? 'Status: Anomalous' : 'Status: Normal'}
          </Popup>
        </Marker>
      ))}
    </>
  );
});

// This component is memoized and will only render once, preventing the map re-initialization error.
const MapRenderer = memo(function MapRenderer({ children }: { children: React.ReactNode }) {
  return (
    <MapContainer scrollWheelZoom={false} className="h-full w-full rounded-md z-0" center={[20.5937, 78.9629]} zoom={5}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {children}
    </MapContainer>
  );
});

const MapView = memo(function MapView({ region, sites }: MapViewProps) {
  const [isClient, setIsClient] = useState(false);

  // This ensures the map is only rendered on the client side.
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const center: [number, number] = useMemo(() => region === 'All'
    ? [20.5937, 78.9629]
    : [regionCenters[region].lat, regionCenters[region].lon], [region]);
  
  const zoom = useMemo(() => region === 'All' ? 5 : regionCenters[region].zoom, [region]);
  
  // Render a skeleton loader until the client-side has mounted.
  if (!isClient) {
    return (
      <div className="h-full w-full flex flex-col">
        <h3 className="p-4 pb-0 text-lg font-semibold">Geospatial View</h3>
        <div className="flex-grow p-4 pt-2">
          <div className="h-full w-full bg-muted rounded-md animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col">
      <h3 className="p-4 pb-0 text-lg font-semibold">Geospatial View</h3>
      <div className="flex-grow p-4 pt-2">
        <MapRenderer>
          <ChangeView center={center} zoom={zoom} />
          <Markers sites={sites} />
        </MapRenderer>
      </div>
    </div>
  );
});

export default MapView;
