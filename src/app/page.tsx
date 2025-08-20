'use client';
import { useState, useMemo } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import AppSidebar from '@/components/layout/sidebar';
import AppHeader from '@/components/layout/header';
import KpiGrid from '@/components/dashboard/kpi-grid';
import ThroughputChart from '@/components/dashboard/throughput-chart';
import MapView from '@/components/dashboard/map-view';
import AnomalyTable from '@/components/dashboard/anomaly-table';
import { kpiData, anomalyData as allAnomalyData } from '@/lib/mock-data';
import type { Region } from '@/types';

export default function Dashboard() {
  const [region, setRegion] = useState<Region>('All');
  const [selectedAnomaly, setSelectedAnomaly] = useState<any>(null);

  const filteredKpiData = useMemo(() => {
    if (region === 'All') return kpiData;
    return kpiData.filter((d) => d.region === region);
  }, [region]);
  
  const filteredAnomalyData = useMemo(() => {
    if (region === 'All') return allAnomalyData;
    return allAnomalyData.filter((d) => d.region === region);
  }, [region]);

  return (
    <SidebarProvider>
      <Sidebar>
        <AppSidebar />
      </Sidebar>
      <SidebarInset>
        <div className="flex h-full flex-col">
          <AppHeader region={region} setRegion={setRegion} />
          <main className="flex-1 space-y-4 p-4 md:p-8 pt-6">
            <KpiGrid data={filteredKpiData} />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <div className="col-span-12 lg:col-span-4 h-[350px] rounded-xl border bg-card text-card-foreground shadow">
                <ThroughputChart data={filteredKpiData} />
              </div>
              <div className="col-span-12 lg:col-span-3 h-[350px] rounded-xl border bg-card text-card-foreground shadow">
                <MapView region={region} sites={filteredKpiData} />
              </div>
            </div>
            <AnomalyTable data={filteredAnomalyData} />
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
