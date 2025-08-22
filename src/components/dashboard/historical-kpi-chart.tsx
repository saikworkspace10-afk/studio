
'use client';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { KpiHistory } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface HistoricalKpiChartProps {
  history: KpiHistory[];
}

export default function HistoricalKpiChart({ history }: HistoricalKpiChartProps) {
  const chartData = history.map(item => ({
    time: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    prb: parseFloat(item.prb_util_percent.toFixed(1)),
  }));

  return (
    <Card>
      <CardHeader className="p-4 pb-0">
        <CardTitle className="text-base font-semibold">24-Hour PRB Utilization Trend</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-2">
        <div className="h-60 w-full overflow-y-auto">
            <ChartContainer
            config={{
                prb: {
                label: 'PRB Util. (%)',
                color: 'hsl(var(--primary))',
                },
            }}
            >
            <ResponsiveContainer width="100%" height={240}>
                <LineChart
                data={chartData}
                margin={{
                    top: 5,
                    right: 20,
                    left: -20,
                    bottom: 0,
                }}
                >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
                <XAxis
                    dataKey="time"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    interval={5} // Show every 6th label (approx every 6 hours)
                />
                <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 'dataMax + 10']}
                />
                <Tooltip
                    cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '3 3' }}
                    content={<ChartTooltipContent indicator="dot" />}
                />
                <Line
                    type="monotone"
                    dataKey="prb"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                />
                </LineChart>
            </ResponsiveContainer>
            </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
