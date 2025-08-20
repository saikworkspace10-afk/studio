'use client';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { SiteKpi } from '@/types';

interface ThroughputChartProps {
  data: SiteKpi[];
}

export default function ThroughputChart({ data }: ThroughputChartProps) {
  const chartData = data
    .sort((a, b) => b.prb_util_percent - a.prb_util_percent)
    .slice(0, 5)
    .map((d) => ({
      name: d.site_id,
      prb: parseFloat(d.prb_util_percent.toFixed(1)),
    }));

  return (
    <div className="h-full w-full flex flex-col">
      <h3 className="p-4 pb-2 text-lg font-semibold">
        Top Sites by PRB Utilization
      </h3>
      <div className="flex-grow p-4 pr-6 pt-0">
        <ChartContainer
          config={{
            prb: {
              label: 'PRB Util. (%)',
              color: 'hsl(var(--primary))',
            },
          }}
          className="h-full w-full"
        >
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
            >
              <Tooltip
                cursor={{ fill: 'hsl(var(--muted))' }}
                content={<ChartTooltipContent />}
              />
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                width={100}
              />
              <Bar dataKey="prb" radius={[0, 4, 4, 0]}>
                 <LabelList
                    dataKey="prb"
                    position="right"
                    offset={8}
                    className="fill-foreground"
                    fontSize={12}
                    formatter={(value: number) => `${value}%`}
                  />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </div>
  );
}
