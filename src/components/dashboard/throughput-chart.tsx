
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
  Rectangle,
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { SiteKpi } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface ThroughputChartProps {
  data: SiteKpi[];
}

export default function ThroughputChart({ data }: ThroughputChartProps) {
  const chartData = data
    .filter(d => d.is_anomalous || d.prb_util_percent > 70)
    .sort((a, b) => a.prb_util_percent - b.prb_util_percent) // Sort ascending for horizontal display
    .slice(0, 10)
    .map((d) => ({
      name: d.site_id,
      prb: parseFloat(d.prb_util_percent.toFixed(1)),
    }));

  const getColor = (prb: number) => {
    if (prb >= 85) return 'hsl(var(--destructive))';
    if (prb >= 70) return 'hsl(var(--chart-4))';
    return 'hsl(var(--chart-2))';
  };

  const chartConfig = {
    prb: {
      label: "PRB%",
    },
  };

  return (
    <Card className="lg:col-span-1">
      <CardHeader>
        <CardTitle>Top Sites by PRB Utilization</CardTitle>
      </CardHeader>
      <CardContent className="pl-2 pr-6">
        <div className="h-[400px] w-full">
          <ChartContainer config={chartConfig} className="w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartData.length > 0 ? (
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 10, right: 30, left: 20, bottom: 5 }}
                >
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    content={<ChartTooltipContent />}
                  />
                  <XAxis 
                    type="number" 
                    domain={[0, 100]} 
                    hide 
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    width={120} // Give space for long labels
                    interval={0}
                  />
                  <Bar 
                    dataKey="prb" 
                    radius={[4, 4, 0, 0]}
                    barSize={20}
                    shape={(props) => <Rectangle {...props} radius={[0, 4, 4, 0]} />} // Correct radius direction
                  >
                    {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getColor(entry.prb)} />
                      ))}
                    <LabelList
                        dataKey="prb"
                        position="right"
                        offset={8}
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
      </CardContent>
    </Card>
  );
}
