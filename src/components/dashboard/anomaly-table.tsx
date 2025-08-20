'use client';
import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import { RcaPanel } from './rca-panel';
import type { Anomaly } from '@/types';

interface AnomalyTableProps {
  data: Anomaly[];
}

export default function AnomalyTable({ data }: AnomalyTableProps) {
  const [selectedAnomaly, setSelectedAnomaly] = useState<Anomaly | null>(null);

  const getSeverityVariant = (severity: Anomaly['severity']) => {
    switch (severity) {
      case 'Critical':
        return 'destructive';
      case 'Major':
        return 'secondary';
      default:
        return 'outline';
    }
  };
  
  const handleRcaClick = (anomaly: Anomaly) => {
    setSelectedAnomaly(anomaly);
  };

  return (
    <>
      <div className="rounded-xl border bg-card text-card-foreground shadow">
        <div className="p-4">
          <h3 className="text-lg font-semibold">Active Anomalies</h3>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Site ID</TableHead>
              <TableHead>Region</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Summary</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((anomaly) => (
              <TableRow key={anomaly.id}>
                <TableCell className="font-medium">{anomaly.site_id}</TableCell>
                <TableCell>{anomaly.region.replace(/_/g, ' ')}</TableCell>
                <TableCell>
                  <Badge variant={getSeverityVariant(anomaly.severity)}>{anomaly.severity}</Badge>
                </TableCell>
                <TableCell className="max-w-xs truncate">{anomaly.summary}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleRcaClick(anomaly)}>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Analyze
                  </Button>
                </TableCell>
              </TableRow>
            ))}
             {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No anomalies detected.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {selectedAnomaly && (
        <RcaPanel
          anomaly={selectedAnomaly}
          isOpen={!!selectedAnomaly}
          onOpenChange={(open) => {
            if (!open) setSelectedAnomaly(null);
          }}
        />
      )}
    </>
  );
}
