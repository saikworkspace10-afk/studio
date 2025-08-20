'use client';
import { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import AppHeader from '@/components/layout/header';
import KpiGrid from '@/components/dashboard/kpi-grid';
import ThroughputChart from '@/components/dashboard/throughput-chart';
import AnomalyTable from '@/components/dashboard/anomaly-table';
import { generateKpiData, generateAnomalyData } from '@/lib/mock-data';
import type { Region, SiteKpi, Anomaly } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

const MapView = dynamic(() => import('@/components/dashboard/map-view'), { 
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

export default function Dashboard() {
  const [region, setRegion] = useState<Region>('All');
  const [kpiData, setKpiData] = useState<SiteKpi[]>([]);
  const [allAnomalyData, setAllAnomalyData] = useState<Anomaly[]>([]);

  useEffect(() => {
    const generatedKpiData = generateKpiData();
    const generatedAnomalyData = generateAnomalyData(generatedKpiData);
    setKpiData(generatedKpiData);
    setAllAnomalyData(generatedAnomalyData);
  }, []);

  const filteredKpiData = useMemo(() => {
    if (region === 'All') return kpiData;
    return kpiData.filter((d) => d.region === region);
  }, [region, kpiData]);
  
  const filteredAnomalyData = useMemo(() => {
    if (region === 'All') return allAnomalyData;
    return allAnomalyData.filter((d) => d.region === region);
  }, [region, allAnomalyData]);

  return (
    <div className="flex h-screen flex-col">
      <AppHeader region={region} setRegion={setRegion} />
      <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-8 pt-6">
        <KpiGrid data={filteredKpiData} />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <div className="col-span-1 lg:col-span-3 rounded-xl border bg-card text-card-foreground shadow">
            <ThroughputChart data={filteredKpiData} />
          </div>
          <div className="col-span-1 lg:col-span-4 rounded-xl border bg-card text-card-foreground shadow min-h-[300px]">
            <MapView region={region} sites={filteredKpiData} />
          </div>
        </div>
        <AnomalyTable data={filteredAnomalyData} />
      </main>
    </div>
  );
}
