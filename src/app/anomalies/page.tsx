'use client';
import { useState, useMemo, useEffect } from 'react';
import { SidebarInset } from '@/components/ui/sidebar';
import AppHeader from '@/components/layout/header';
import AnomalyTable from '@/components/dashboard/anomaly-table';
import { generateKpiData, generateAnomalyData } from '@/lib/mock-data';
import type { Region, SiteKpi, Anomaly } from '@/types';

export default function AnomaliesPage() {
  const [region, setRegion] = useState<Region>('All');
  const [allAnomalyData, setAllAnomalyData] = useState<Anomaly[]>([]);

  useEffect(() => {
    // In a real app, you'd fetch this data. Here we generate it.
    const generatedKpiData = generateKpiData();
    const generatedAnomalyData = generateAnomalyData(generatedKpiData);
    setAllAnomalyData(generatedAnomalyData);
  }, []);

  const filteredAnomalyData = useMemo(() => {
    if (region === 'All') return allAnomalyData;
    return allAnomalyData.filter((d) => d.region === region);
  }, [region, allAnomalyData]);

  return (
    <SidebarInset>
      <div className="flex h-full flex-col">
        <AppHeader region={region} setRegion={setRegion} />
        <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-8 pt-6">
           <h2 className="text-2xl font-bold tracking-tight">AI Insights</h2>
           <p className="text-muted-foreground">
              A comprehensive list of all detected anomalies across the network, analyzed by AI.
            </p>
          <AnomalyTable data={filteredAnomalyData} />
        </main>
      </div>
    </SidebarInset>
  );
}
