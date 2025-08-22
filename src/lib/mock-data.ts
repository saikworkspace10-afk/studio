import type { SiteKpi, Anomaly, Region } from '@/types';

const regions: Record<Exclude<Region, 'All'>, { lat: number; lon: number }> = {
  Hyderabad_CBD: { lat: 17.385, lon: 78.4867 },
  Bangalore_Koramangala: { lat: 12.9352, lon: 77.6245 },
  Mumbai_BKC: { lat: 19.067, lon: 72.87 },
  Delhi_CP: { lat: 28.6304, lon: 77.2177 },
};

const generateRandomInRange = (min: number, max: number) =>
  Math.random() * (max - min) + min;

// Determines the type of site to generate
type SiteProfile = 'Normal' | 'Minor' | 'Major' | 'Critical';

const getSiteProfile = (): SiteProfile => {
  const rand = Math.random();
  if (rand < 0.05) return 'Critical'; // 5% chance
  if (rand < 0.15) return 'Major';    // 10% chance
  if (rand < 0.30) return 'Minor';     // 15% chance
  return 'Normal';                   // 70% chance
};


export const generateKpiData = (): SiteKpi[] => {
  return Object.entries(regions)
    .flatMap(([regionName, coords]) =>
      Array.from({ length: 20 }, (_, i) => {
        const profile = getSiteProfile();
        let throughput_mbps, latency_ms, prb_util_percent, drop_rate_percent;

        switch (profile) {
          case 'Critical':
            throughput_mbps = generateRandomInRange(20, 60);
            latency_ms = generateRandomInRange(80, 150);
            prb_util_percent = generateRandomInRange(85, 98);
            drop_rate_percent = generateRandomInRange(3, 8);
            break;
          case 'Major':
            throughput_mbps = generateRandomInRange(50, 100);
            latency_ms = generateRandomInRange(60, 80);
            prb_util_percent = generateRandomInRange(75, 85);
            drop_rate_percent = generateRandomInRange(2, 4);
            break;
          case 'Minor':
            throughput_mbps = generateRandomInRange(80, 120);
            latency_ms = generateRandomInRange(45, 60);
            prb_util_percent = generateRandomInRange(65, 75);
            drop_rate_percent = generateRandomInRange(1.5, 2.5);
            break;
          default: // Normal
            throughput_mbps = generateRandomInRange(120, 250);
            latency_ms = generateRandomInRange(25, 45);
            prb_util_percent = generateRandomInRange(30, 65);
            drop_rate_percent = generateRandomInRange(0.5, 1.5);
            break;
        }

        return {
          site_id: `${regionName.substring(0, 3).toUpperCase()}-${String(i + 1).padStart(3, '0')}`,
          lat: coords.lat + (Math.random() - 0.5) * 0.1,
          lon: coords.lon + (Math.random() - 0.5) * 0.1,
          region: regionName as Exclude<Region, 'All'>,
          throughput_mbps,
          latency_ms,
          prb_util_percent,
          drop_rate_percent,
          is_anomalous: profile !== 'Normal',
          timestamp: new Date().toISOString(),
        };
      })
    );
};

export const generateAnomalyData = (kpiData: SiteKpi[]): Anomaly[] => {
  return kpiData
    .filter((d) => d.is_anomalous)
    .map((d, i) => {
      let severity: Anomaly['severity'];
      let summary: string;

      // Determine severity based on the more realistic PRB util value
      if (d.prb_util_percent > 85) {
        severity = 'Critical';
        summary = `Critical PRB utilization at ${d.prb_util_percent.toFixed(1)}% and low throughput causing severe service degradation.`;
      } else if (d.prb_util_percent > 75) {
        severity = 'Major';
        summary = `Major latency spike (${d.latency_ms.toFixed(1)}ms) and high PRB utilization indicating potential backhaul congestion.`;
      } else {
        severity = 'Minor';
        summary = `Minor increase in latency to ${d.latency_ms.toFixed(1)}ms and drop rate; monitoring is recommended.`;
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
