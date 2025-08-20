'use client';
import { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import AppSidebar from '@/components/layout/sidebar';
import AppHeader from '@/components/layout/header';
import { generateKpiData } from '@/lib/mock-data';
import type { Region, SiteKpi } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

const MapView = dynamic(() => import('@/components/dashboard/map-view'), { 
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

export default function MapPage() {
  const [region, setRegion] = useState<Region>('All');
  const [kpiData, setKpiData] = useState<SiteKpi[]>([]);

  useEffect(() => {
    const generatedKpiData = generateKpiData();
    setKpiData(generatedKpiData);
  }, []);

  const filteredKpiData = useMemo(() => {
    if (region === 'All') return kpiData;
    return kpiData.filter((d) => d.region === region);
  }, [region, kpiData]);

  return (
    <SidebarProvider>
      <Sidebar>
        <AppSidebar />
      </Sidebar>
      <SidebarInset>
        <div className="flex h-full flex-col">
          <AppHeader region={region} setRegion={setRegion} />
          <main className="flex-1">
            <MapView region={region} sites={filteredKpiData} />
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
