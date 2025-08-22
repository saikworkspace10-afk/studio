
export type Region =
  | 'All'
  | 'Hyderabad_CBD'
  | 'Bangalore_Koramangala'
  | 'Mumbai_BKC'
  | 'Delhi_CP';

export interface KpiHistory {
  timestamp: string;
  prb_util_percent: number;
  latency_ms: number;
  throughput_mbps: number;
}

export interface SiteKpi {
  site_id: string;
  lat: number;
  lon: number;
  region: Exclude<Region, 'All'>;
  throughput_mbps: number;
  latency_ms: number;
  prb_util_percent: number;
  drop_rate_percent: number;
  is_anomalous: boolean;
  timestamp: string;
  history: KpiHistory[];
  capex_usd: number;
  is_predicted?: boolean;
  prediction_reason?: string;
  prediction_confidence?: number;
}

export interface Anomaly {
  id: string;
  site_id: string;
  region: Exclude<Region, 'All'>;
  start_ts: string;
  severity: 'Critical' | 'Major' | 'Minor';
  summary: string;
  kpis: {
    metric: string;
    value: number;
    unit: string;
  }[];
  history: KpiHistory[];
}

export type TicketStatus = 'In Progress' | 'Completed' | 'Stopped';

export interface Ticket {
  id: string;
  title: string;
  description: string;
  site_id: string;
  severity: Anomaly['severity'];
  status: TicketStatus;
  created_at: string;
}
