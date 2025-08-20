'use client';
import { useMemo } from 'react';
import KpiCard from './kpi-card';
import { Gauge, Clock, ArrowDownCircle, BarChart } from 'lucide-react';
import type { SiteKpi } from '@/types';

interface KpiGridProps {
  data: SiteKpi[];
}

export default function KpiGrid({ data }: KpiGridProps) {
  const averageKpis = useMemo(() => {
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
    return {
      throughput: total.throughput / data.length,
      latency: total.latency / data.length,
      dropRate: total.dropRate / data.length,
      prbUtilization: total.prbUtilization / data.length,
    };
  }, [data]);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="Avg. Throughput"
        value={`${averageKpis.throughput.toFixed(1)} Mbps`}
        description="Average user download speed"
        Icon={Gauge}
      />
      <KpiCard
        title="Avg. Latency"
        value={`${averageKpis.latency.toFixed(1)} ms`}
        description="Round-trip time for data packets"
        Icon={Clock}
      />
      <KpiCard
        title="Avg. Drop Rate"
        value={`${averageKpis.dropRate.toFixed(2)}%`}
        description="Percentage of dropped connections"
        Icon={ArrowDownCircle}
      />
      <KpiCard
        title="Avg. PRB Utilization"
        value={`${averageKpis.prbUtilization.toFixed(1)}%`}
        description="Physical resource block usage"
        Icon={BarChart}
      />
    </div>
  );
}
