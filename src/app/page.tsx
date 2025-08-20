'use client';
import { useState, useMemo, useEffect } from 'react';
import AppHeader from '@/components/layout/header';
import KpiGrid from '@/components/dashboard/kpi-grid';
import ThroughputChart from '@/components/dashboard/throughput-chart';
import AnomalyTable from '@/components/dashboard/anomaly-table';
import { generateKpiData, generateAnomalyData } from '@/lib/mock-data';
import type { Region, SiteKpi, Anomaly } from '@/types';
import { SidebarInset } from '@/components/ui/sidebar';
import { Card } from '@/components/ui/card';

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
    <SidebarInset>
      <div className="flex h-full flex-col">
        <AppHeader region={region} setRegion={setRegion} />
        <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-8 pt-6">
          <KpiGrid data={filteredKpiData} />
          <Card className="p-4">
            <ThroughputChart data={filteredKpiData} />
          </Card>
          <AnomalyTable data={filteredAnomalyData} />
        </main>
      </div>
    </SidebarInset>
  );
}