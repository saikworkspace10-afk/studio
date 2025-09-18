'use client';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LabelList,
  Cell,
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { SiteKpi } from '@/types';

interface ThroughputChartProps {
  data: SiteKpi[];
}

export default function ThroughputChart({ data }: ThroughputChartProps) {
  const chartData = data
    .filter(d => d.is_anomalous || d.prb_util_percent > 75)
    .sort((a, b) => b.prb_util_percent - a.prb_util_percent)
    .slice(0, 10)
    .map((d) => ({
      name: d.site_id,
      prb: parseFloat(d.prb_util_percent.toFixed(1)),
    }));

  const getColor = (prb: number) => {
    if (prb >= 85) return 'hsl(var(--destructive))';
    if (prb >= 60) return 'hsl(var(--chart-4))';
    return 'hsl(var(--chart-2))';
  };

  return (
    <div className="h-full w-full flex flex-col">
      <h3 className="p-4 pb-2 text-lg font-semibold">
        Top Sites by PRB Utilization
      </h3>
      <div className="flex-grow p-4 pr-6 pt-0 min-h-[300px]">
        <ChartContainer
          config={{
            prb: {
              label: 'PRB Util. (%)',
            },
          }}
          className="h-full w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            {chartData.length > 0 ? (
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 10, left: 0, bottom: 5 }}
              >
                <Tooltip
                  cursor={{ fill: 'hsl(var(--muted))' }}
                  content={<ChartTooltipContent />}
                />
                <XAxis
                  dataKey="name"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  angle={-45}
                  textAnchor="end"
                  height={50}
                  interval={0}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                />
                <Bar dataKey="prb" radius={[4, 4, 0, 0]} barSize={30}>
                   {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getColor(entry.prb)} />
                    ))}
                  <LabelList
                      dataKey="prb"
                      position="top"
                      offset={4}
                      className="fill-foreground"
                      fontSize={10}
                      formatter={(value: number) => `${value}%`}
                    />
                </Bar>
              </BarChart>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No sites with high utilization in this region.
              </div>
            )}
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </div>
  );
}
