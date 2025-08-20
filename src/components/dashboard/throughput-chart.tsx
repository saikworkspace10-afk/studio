'use client';
import {
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  PolarAngleAxis,
  Tooltip,
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { SiteKpi } from '@/types';

interface ThroughputChartProps {
  data: SiteKpi[];
}

export default function ThroughputChart({ data }: ThroughputChartProps) {
  const chartData = data
    .sort((a, b) => b.prb_util_percent - a.prb_util_percent)
    .slice(0, 6)
    .map((d, index) => ({
      name: d.site_id,
      prb: d.prb_util_percent,
      fill: `hsl(var(--chart-${index + 1}))`,
    }));

  return (
    <div className="h-full w-full flex flex-col">
      <h3 className="p-4 pb-0 text-lg font-semibold">
        Top Sites by PRB Utilization
      </h3>
      <div className="flex-grow p-4 pt-2">
        <ChartContainer
          config={{
            prb: {
              label: 'PRB Util. (%)',
            },
          }}
          className="h-full w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              data={chartData}
              innerRadius="20%"
              outerRadius="100%"
              startAngle={90}
              endAngle={450}
            >
              <PolarAngleAxis
                type="number"
                domain={[0, 100]}
                tick={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ strokeDasharray: '4 4' }}
                content={<ChartTooltipContent />}
              />
              <RadialBar
                dataKey="prb"
                background={{ fill: 'hsl(var(--muted))' }}
                cornerRadius={10}
              />
            </RadialBarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </div>
  );
}
