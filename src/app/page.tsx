'use client';
import { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import AppHeader from '@/components/layout/header';
import KpiGrid from '@/components/dashboard/kpi-grid';
import ThroughputChart from '@/components/dashboard/throughput-chart';
import { generateKpiData } from '@/lib/mock-data';
import type { Region, SiteKpi } from '@/types';
import { SidebarInset } from '@/components/ui/sidebar';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const MapView = dynamic(() => import('@/components/dashboard/map-view'), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

export default function Dashboard() {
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
    <SidebarInset>
      <div className="flex h-full flex-col">
        <AppHeader region={region} setRegion={setRegion} />
        <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-8 pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
              <p className="text-muted-foreground">
                A high-level overview of network performance and health.
              </p>
            </div>
          </div>
          <KpiGrid data={filteredKpiData} />
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
              <Card className="lg:col-span-3 p-4 min-h-[480px]">
                <MapView region={region} sites={filteredKpiData} />
              </Card>
              <div className="lg:col-span-2">
                <ThroughputChart data={filteredKpiData} />
              </div>
            </div>
        </main>
      </div>
    </SidebarInset>
  );
}
