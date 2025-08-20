'use client';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
} from '@/components/ui/chart';
import type { SiteKpi } from '@/types';

interface ThroughputChartProps {
  data: SiteKpi[];
}

export default function ThroughputChart({ data }: ThroughputChartProps) {
  const chartData = data
    .sort((a, b) => b.prb_util_percent - a.prb_util_percent)
    .slice(0, 15)
    .map((d) => ({
      name: d.site_id,
      prb: d.prb_util_percent,
    }));

  return (
    <div className="h-full w-full flex flex-col">
       <h3 className="p-4 pb-0 text-lg font-semibold">Top Sites by PRB Utilization</h3>
      <div className="flex-grow p-4 pt-2">
      <ChartContainer
        config={{
          prb: {
            label: 'PRB Util. (%)',
            color: 'hsl(var(--primary))',
          },
        }}
        className="h-full w-full"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
            <XAxis type="number" hide />
            <YAxis
              dataKey="name"
              type="category"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: 'hsl(var(--foreground))' }}
              width={100}
            />
             <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent />} />
            <Bar dataKey="prb" radius={4} />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
      </div>
    </div>
  );
}
