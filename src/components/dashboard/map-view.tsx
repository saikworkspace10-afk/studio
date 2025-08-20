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
const orangeIcon = createIcon('orange');
const greenIcon = createIcon('green');

interface MapViewProps {
  region: Region;
  sites: SiteKpi[];
}

const MapView = ({ region, sites }: MapViewProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  // Initialize map
  useEffect(() => {
    if (mapRef.current && !map) {
      const mapInstance = L.map(mapRef.current, {
        center: [20.5937, 78.9629],
        zoom: 5,
        scrollWheelZoom: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(mapInstance);
      
      setMap(mapInstance);

      // This is the cleanup function that will run when the component unmounts
      return () => {
        mapInstance.remove();
        setMap(null);
      };
    }
  }, [map]); // The dependency on `map` ensures this only runs when the map state changes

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
        const icon = site.prb_util_percent > 85 ? redIcon :
                     site.prb_util_percent > 60 ? orangeIcon : greenIcon;
        
        const marker = L.marker([site.lat, site.lon], { icon })
          .addTo(map)
          .bindPopup(`<b>${site.site_id}</b><br/>PRB Utilization: ${site.prb_util_percent.toFixed(1)}%<br/>${site.is_anomalous ? 'Status: Anomalous' : 'Status: Normal'}`);
        
        markersRef.current.push(marker);
      });
    }
  }, [sites, map]);

  return <div ref={mapRef} className="h-full w-full z-0" />;
};

export default memo(MapView);
