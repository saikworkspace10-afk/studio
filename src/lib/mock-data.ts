
import type { SiteKpi, Anomaly, Region, KpiHistory } from '@/types';

const regions: Record<Exclude<Region, 'All'>, { lat: number; lon: number }> = {
  Hyderabad_CBD: { lat: 17.385, lon: 78.4867 },
  Bangalore_Koramangala: { lat: 12.9352, lon: 77.6245 },
  Mumbai_BKC: { lat: 19.067, lon: 72.87 },
  Delhi_CP: { lat: 28.6304, lon: 77.2177 },
};

const generateRandomInRange = (min: number, max: number) =>
  Math.random() * (max - min) + min;

type SiteProfile = 'Normal' | 'Minor' | 'Major' | 'Critical';

const getSiteProfile = (): SiteProfile => {
  const rand = Math.random();
  if (rand < 0.05) return 'Critical'; 
  if (rand < 0.15) return 'Major';    
  if (rand < 0.30) return 'Minor';     
  return 'Normal';                   
};

// Generates a single historical data point.
const generateHistoryPoint = (base: number, deviation: number, hour: number, isWeekend: boolean) => {
  // Simulate daily traffic patterns (e.g., lower at night, peaks during day)
  const hourFactor = Math.sin((hour - 6) * (Math.PI / 12)) * 0.5 + 0.5; // Sine wave for daily pattern
  const weekendFactor = isWeekend ? 1.2 : 1.0; // Higher traffic on weekends
  const noise = (Math.random() - 0.5) * deviation;
  return Math.max(0, base * hourFactor * weekendFactor + noise);
};

export const generateKpiData = (): SiteKpi[] => {
  return Object.entries(regions).flatMap(([regionName, coords]) =>
    Array.from({ length: 20 }, (_, i) => {
      const profile = getSiteProfile();
      let kpis;

      switch (profile) {
        case 'Critical':
          kpis = {
            throughput_mbps: generateRandomInRange(10, 50),
            latency_ms: generateRandomInRange(100, 200),
            prb_util_percent: generateRandomInRange(85, 98),
            drop_rate_percent: generateRandomInRange(5, 10),
          };
          break;
        case 'Major':
          kpis = {
            throughput_mbps: generateRandomInRange(40, 80),
            latency_ms: generateRandomInRange(70, 100),
            prb_util_percent: generateRandomInRange(75, 85),
            drop_rate_percent: generateRandomInRange(2, 5),
          };
          break;
        case 'Minor':
          kpis = {
            throughput_mbps: generateRandomInRange(70, 120),
            latency_ms: generateRandomInRange(45, 70),
            prb_util_percent: generateRandomInRange(65, 75),
            drop_rate_percent: generateRandomInRange(1, 2),
          };
          break;
        default: // Normal
          kpis = {
            throughput_mbps: generateRandomInRange(120, 250),
            latency_ms: generateRandomInRange(20, 45),
            prb_util_percent: generateRandomInRange(30, 65),
            drop_rate_percent: generateRandomInRange(0.1, 1),
          };
          break;
      }
      
      const now = new Date();
      const isWeekend = now.getDay() === 0 || now.getDay() === 6;
      const history: KpiHistory[] = Array.from({ length: 24 }, (_, h) => {
        const timestamp = new Date(now.getTime() - (23 - h) * 60 * 60 * 1000);
        return {
          timestamp: timestamp.toISOString(),
          prb_util_percent: generateHistoryPoint(kpis.prb_util_percent, 10, timestamp.getHours(), isWeekend),
          latency_ms: generateHistoryPoint(kpis.latency_ms, 15, timestamp.getHours(), isWeekend),
          throughput_mbps: generateHistoryPoint(kpis.throughput_mbps, 20, timestamp.getHours(), isWeekend),
        };
      });

      return {
        site_id: `${regionName.substring(0, 3).toUpperCase()}-${String(i + 1).padStart(3, '0')}`,
        lat: coords.lat + (Math.random() - 0.5) * 0.1,
        lon: coords.lon + (Math.random() - 0.5) * 0.1,
        region: regionName as Exclude<Region, 'All'>,
        ...kpis,
        capex_usd: generateRandomInRange(50000, 150000),
        is_anomalous: profile !== 'Normal',
        timestamp: now.toISOString(),
        history,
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

      if (d.prb_util_percent > 85) {
        severity = 'Critical';
        summary = `Critical PRB utilization at ${d.prb_util_percent.toFixed(1)}% and low throughput (${d.throughput_mbps.toFixed(1)} Mbps) causing severe service degradation.`;
      } else if (d.prb_util_percent > 75) {
        severity = 'Major';
        summary = `Major latency spike (${d.latency_ms.toFixed(1)}ms) and high PRB utilization (${d.prb_util_percent.toFixed(1)}%) indicating potential backhaul congestion.`;
      } else {
        severity = 'Minor';
        summary = `Minor increase in latency to ${d.latency_ms.toFixed(1)}ms and elevated drop rate of ${d.drop_rate_percent.toFixed(2)}%; monitoring is recommended.`;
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
          { metric: 'Throughput', value: parseFloat(d.throughput_mbps.toFixed(2)), unit: 'Mbps' },
          { metric: 'Drop Rate', value: parseFloat(d.drop_rate_percent.toFixed(2)), unit: '%' },
        ],
        history: d.history,
      };
    });
};
