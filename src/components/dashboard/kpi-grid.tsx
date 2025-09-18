'use client';
import { useMemo } from 'react';
import KpiCard from './kpi-card';
import { Gauge, Clock, ArrowDownCircle, BarChart } from 'lucide-react';
import type { SiteKpi } from '@/types';

interface KpiGridProps {
  data: SiteKpi[];
}

export default function KpiGrid({ data }: KpiGridProps) {
  const aggregateKpis = useMemo(() => {
    if (data.length === 0) {
      return {
        throughput: 0,
        latency: 0,
        dropRate: 0,
        prbUtilization: 0,
      };
    }
    const total = data.reduce(
      (acc, curr) => ({
        throughput: acc.throughput + curr.throughput_mbps,
        latency: acc.latency + curr.latency_ms,
        dropRate: acc.dropRate + curr.drop_rate_percent,
        prbUtilization: acc.prbUtilization + curr.prb_util_percent,
      }),
      { throughput: 0, latency: 0, dropRate: 0, prbUtilization: 0 }
    );
    
    const count = data.length;
    return {
      throughput: total.throughput / count,
      latency: total.latency / count,
      dropRate: total.dropRate / count,
      prbUtilization: total.prbUtilization / count,
    };
  }, [data]);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="Avg. Throughput"
        value={`${aggregateKpis.throughput.toFixed(1)} Mbps`}
        description="Avg. user download speed"
        Icon={Gauge}
        iconColor="text-green-500"
      />
      <KpiCard
        title="Avg. Latency"
        value={`${aggregateKpis.latency.toFixed(1)} ms`}
        description="Round-trip time for data"
        Icon={Clock}
        iconColor="text-yellow-500"
      />
      <KpiCard
        title="Avg. Drop Rate"
        value={`${aggregateKpis.dropRate.toFixed(2)}%`}
        description="Dropped connections"
        Icon={ArrowDownCircle}
        iconColor="text-red-500"
      />
      <KpiCard
        title="Avg. PRB Utilization"
        value={`${aggregateKpis.prbUtilization.toFixed(1)}%`}
        description="Physical resource block usage"
        Icon={BarChart}
        iconColor="text-blue-500"
      />
    </div>
  );
}
