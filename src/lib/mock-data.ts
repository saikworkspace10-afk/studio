import type { SiteKpi, Anomaly, Region } from '@/types';

const regions: Record<Exclude<Region, 'All'>, { lat: number; lon: number }> = {
  Hyderabad_CBD: { lat: 17.385, lon: 78.4867 },
  Bangalore_Koramangala: { lat: 12.9352, lon: 77.6245 },
  Mumbai_BKC: { lat: 19.067, lon: 72.87 },
  Delhi_CP: { lat: 28.6304, lon: 77.2177 },
};

const generateRandomKpi = (base: number, variance: number) =>
  base + (Math.random() - 0.5) * variance;

export const generateKpiData = (): SiteKpi[] => {
  return Object.entries(regions)
    .flatMap(([regionName, coords]) =>
      Array.from({ length: 20 }, (_, i) => {
        const isAnomalous = Math.random() < 0.15;
        return {
          site_id: `${regionName.substring(0, 3).toUpperCase()}-${String(i + 1).padStart(3, '0')}`,
          lat: coords.lat + (Math.random() - 0.5) * 0.1,
          lon: coords.lon + (Math.random() - 0.5) * 0.1,
          region: regionName as Exclude<Region, 'All'>,
          throughput_mbps: generateRandomKpi(150, 50),
          latency_ms: generateRandomKpi(isAnomalous ? 80 : 35, 10),
          prb_util_percent: generateRandomKpi(isAnomalous ? 90 : 55, 15),
          drop_rate_percent: generateRandomKpi(isAnomalous ? 2.5 : 1.2, 0.5),
          is_anomalous: isAnomalous,
          timestamp: new Date().toISOString(),
        };
      })
    );
};

export const generateAnomalyData = (kpiData: SiteKpi[]): Anomaly[] => {
  return kpiData
    .filter((d) => d.is_anomalous)
    .map((d, i) => {
      const severity = (['Critical', 'Major', 'Minor'] as const)[Math.floor(Math.random() * 3)];
      let summary = '';

      switch (severity) {
        case 'Critical':
          summary = `Critical PRB utilization at ${d.prb_util_percent.toFixed(1)}% causing severe service degradation.`;
          break;
        case 'Major':
          summary = `Major latency spike (${d.latency_ms.toFixed(1)}ms) and high drop rate indicating potential hardware fault.`;
          break;
        case 'Minor':
          summary = `Minor PRB utilization increase to ${d.prb_util_percent.toFixed(1)}%, suggesting monitoring for capacity issues.`;
          break;
      }
      
      // Fallback for edge cases
      if (!summary) {
         summary =
          d.prb_util_percent > 85
            ? 'High PRB utilization suggesting capacity congestion.'
            : 'High latency and drop rate indicating potential interference or hardware issue.';
      }

      return {
        id: `INC-${String(i + 1).padStart(4, '0')}`,
        site_id: d.site_id,
        region: d.region,
        start_ts: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24).toISOString(),
        severity: severity,
        summary: summary,
        kpis: [
          { metric: 'PRB Utilization', value: parseFloat(d.prb_util_percent.toFixed(2)), unit: '%' },
          { metric: 'Latency', value: parseFloat(d.latency_ms.toFixed(2)), unit: 'ms' },
          { metric: 'Drop Rate', value: parseFloat(d.drop_rate_percent.toFixed(2)), unit: '%' },
        ],
      }
    });
};
