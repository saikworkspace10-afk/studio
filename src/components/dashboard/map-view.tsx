'use client';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import type { Region, SiteKpi } from '@/types';
import L from 'leaflet';
import { useMemo, memo, useState, useEffect } from 'react';

// This is to fix the issue with the default icon path in react-leaflet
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

const MapView = memo(function MapView({ region, sites }: MapViewProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const center: [number, number] = region === 'All'
    ? [20.5937, 78.9629] // Default to India center
    : [regionCenters[region].lat, regionCenters[region].lon];
  const zoom = region === 'All' ? 5 : regionCenters[region].zoom;

  const markers = useMemo(() => {
    return sites.map(site => (
      <Marker key={site.site_id} position={[site.lat, site.lon]} icon={icon}>
        <Popup>
          <b>{site.site_id}</b><br/>
          {site.is_anomalous ? 'Anomalous' : 'Normal'}
        </Popup>
      </Marker>
    ));
  }, [sites]);

  if (!isClient) {
    return <div className="h-full w-full bg-muted rounded-md animate-pulse"></div>;
  }

  return (
    <div className="h-full w-full flex flex-col">
      <h3 className="p-4 pb-0 text-lg font-semibold">Geospatial View</h3>
      <div className="flex-grow p-4 pt-2">
        <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} className="h-full w-full rounded-md z-0">
          <ChangeView center={center} zoom={zoom} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {markers}
        </MapContainer>
      </div>
    </div>
  );
});

export default MapView;
