'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin } from 'lucide-react';
import type { Region, SiteKpi } from '@/types';

interface MapViewProps {
  region: Region;
  sites: SiteKpi[];
}

// Placeholder centers for demonstration
const regionCenters: Record<Exclude<Region, 'All'>, { lat: number, lon: number, zoom: number }> = {
  Hyderabad_CBD: { lat: 17.385, lon: 78.4867, zoom: 13 },
  Bangalore_Koramangala: { lat: 12.9352, lon: 77.6245, zoom: 13 },
  Mumbai_BKC: { lat: 19.067, lon: 72.87, zoom: 13 },
  Delhi_CP: { lat: 28.6304, lon: 77.2177, zoom: 13 },
};

export default function MapView({ region, sites }: MapViewProps) {
  const anomalousSites = sites.filter(s => s.is_anomalous).length;

  return (
    <div className="h-full w-full flex flex-col">
      <h3 className="p-4 pb-0 text-lg font-semibold">Geospatial View</h3>
      <div className="flex-grow p-4 pt-2">
        <div className="relative h-full w-full rounded-md bg-muted flex flex-col items-center justify-center">
            <MapPin className="w-16 h-16 text-muted-foreground/50" />
            <p className="mt-4 text-center text-muted-foreground">
              Map view unavailable. <br/> Required library 'react-leaflet' not installed.
            </p>
            <div className="absolute bottom-4 left-4 right-4 bg-background/80 backdrop-blur-sm p-3 rounded-lg shadow-lg border">
                <h4 className="font-semibold text-sm">Current View: {region.replace(/_/g, ' ')}</h4>
                <p className="text-xs text-muted-foreground">{sites.length} sites displayed</p>
                <p className="text-xs text-destructive">{anomalousSites} anomalous sites</p>
            </div>
        </div>
      </div>
    </div>
  );
}
