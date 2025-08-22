'use client';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef, useState, memo } from 'react';
import type { Region, SiteKpi } from '@/types';

// Default icon fix
import 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/images/marker-icon.png';
import 'leaflet/dist/images/marker-icon-2x.png';

const regionCenters: Record<Exclude<Region, 'All'>, { lat: number, lon: number, zoom: number }> = {
  Hyderabad_CBD: { lat: 17.385, lon: 78.4867, zoom: 12 },
  Bangalore_Koramangala: { lat: 12.9352, lon: 77.6245, zoom: 13 },
  Mumbai_BKC: { lat: 19.067, lon: 72.87, zoom: 13 },
  Delhi_CP: { lat: 28.6304, lon: 77.2177, zoom: 13 },
};

const createIcon = (color: string) => L.icon({
  iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const redIcon = createIcon('red');
const greenIcon = createIcon('green');
const violetIcon = createIcon('violet'); // For predicted sites

interface MapContainerWrapperProps {
  onMapReady: (map: L.Map) => void;
}

const MapContainerWrapper = memo(({ onMapReady }: MapContainerWrapperProps) => {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mapInstance: L.Map | null = null;
    if (mapRef.current && !mapRef.current.hasChildNodes()) { // Prevent re-initialization
      mapInstance = L.map(mapRef.current, {
        center: [20.5937, 78.9629],
        zoom: 5,
        scrollWheelZoom: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(mapInstance);

      onMapReady(mapInstance);
    }
    
    // Cleanup not strictly needed with the guard, but good practice
    return () => {
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={mapRef} className="h-full w-full z-0" />;
});
MapContainerWrapper.displayName = 'MapContainerWrapper';

// Update SiteKpi to include the optional is_predicted flag
interface MapViewSite extends SiteKpi {
  is_predicted?: boolean;
}

interface MapViewProps {
  region: Region;
  sites: MapViewSite[];
}

const MapView = ({ region, sites }: MapViewProps) => {
  const [map, setMap] = useState<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  // Update view when region changes
  useEffect(() => {
    if (map) {
      if (region === 'All') {
        map.setView([20.5937, 78.9629], 5);
      } else {
        const { lat, lon, zoom } = regionCenters[region];
        map.setView([lat, lon], zoom);
      }
    }
  }, [region, map]);

  // Update markers when sites change
  useEffect(() => {
    if (map) {
      // Clear existing markers
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current = [];

      // Add new markers
      sites.forEach(site => {
        let icon;
        let statusText;

        if (site.is_predicted) {
            icon = violetIcon;
            statusText = 'Status: Predicted Risk';
        } else if (site.is_anomalous) {
            icon = redIcon;
            statusText = 'Status: Current Anomaly';
        } else {
            icon = greenIcon;
            statusText = 'Status: Normal';
        }
        
        const marker = L.marker([site.lat, site.lon], { icon })
          .addTo(map)
          .bindPopup(`<b>${site.site_id}</b><br/>PRB Utilization: ${site.prb_util_percent.toFixed(1)}%<br/>${statusText}`);
        
        markersRef.current.push(marker);
      });
    }
  }, [sites, map]);

  return <MapContainerWrapper onMapReady={setMap} />;
};

export default memo(MapView);
