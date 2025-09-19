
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
const yellowIcon = createIcon('yellow'); // For non-critical anomalies


interface MapContainerWrapperProps {
  onMapReady: (map: L.Map) => void;
}

const MapContainerWrapper = memo(({ onMapReady }: MapContainerWrapperProps) => {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mapInstance: L.Map | null = null;
    // Prevent re-initialization: only run if the map container is empty
    if (mapRef.current && !mapRef.current.hasChildNodes()) { 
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
  }, []); // Empty dependency array ensures this runs only once on mount

  return <div ref={mapRef} className="h-full w-full z-0" />;
});
MapContainerWrapper.displayName = 'MapContainerWrapper';


interface MapViewProps {
  region: Region;
  sites: SiteKpi[];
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

      // Add new markers for all sites
      sites.forEach(site => {
        let icon;
        let popupContent;

        if (site.is_predicted) {
            icon = violetIcon;
            popupContent = `<b>${site.site_id}</b><br/>Status: Predicted Risk`;
             if (site.prediction_reason) {
              popupContent += `<br/><br/><b>Reason:</b> ${site.prediction_reason}`;
            }
            if (site.prediction_confidence) {
              popupContent += `<br/><b>Confidence:</b> ${(site.prediction_confidence * 100).toFixed(0)}%`;
            }
        } else if (site.prb_util_percent >= 85) {
            icon = redIcon;
            popupContent = `<b>${site.site_id}</b><br/>PRB Utilization: ${site.prb_util_percent.toFixed(1)}%<br/>Status: Critical Anomaly`;
        } else if (site.is_anomalous) {
            icon = yellowIcon;
            popupContent = `<b>${site.site_id}</b><br/>PRB Utilization: ${site.prb_util_percent.toFixed(1)}%<br/>Status: Warning / Anomaly`;
        } else {
            icon = greenIcon;
            popupContent = `<b>${site.site_id}</b><br/>PRB Utilization: ${site.prb_util_percent.toFixed(1)}%<br/>Status: Normal`;
        }
        
        const marker = L.marker([site.lat, site.lon], { icon })
          .addTo(map)
          .bindPopup(popupContent);
        
        markersRef.current.push(marker);
      });
    }
  }, [sites, map]);

  return <MapContainerWrapper onMapReady={setMap} />;
};

export default memo(MapView);

