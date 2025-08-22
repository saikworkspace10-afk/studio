
'use client';
import { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import AppHeader from '@/components/layout/header';
import { SidebarInset } from '@/components/ui/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { BrainCircuit, CheckCircle, AlertTriangle, Sparkles } from 'lucide-react';
import type { Region, SiteKpi, Anomaly } from '@/types';
import { generateKpiData } from '@/lib/mock-data';
import { predictSiteCongestion, PredictSiteCongestionOutput } from '@/ai/flows/site-prediction-flow';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { RcaPanel } from '@/components/dashboard/rca-panel';

const MapView = dynamic(() => import('@/components/dashboard/map-view'), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

// A type for the object we'll use to trigger the RCA panel
type ProactiveAnalysisTarget = {
  id: string;
  site_id: string;
  summary: string;
  kpis: [],
  history: [],
  region: Exclude<Region, "All">,
  severity: 'Critical' | 'Major' | 'Minor',
  start_ts: string,
}

export default function SitePredictionsPage() {
  const [region, setRegion] = useState<Region>('All');
  const [kpiData, setKpiData] = useState<SiteKpi[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [predictions, setPredictions] = useState<PredictSiteCongestionOutput | null>(null);
  const [selectedAnalysis, setSelectedAnalysis] = useState<ProactiveAnalysisTarget | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Generate base data on load
    const generatedKpiData = generateKpiData();
    setKpiData(generatedKpiData);
  }, []);
  
  const filteredKpiData = useMemo(() => {
    if (region === 'All') return kpiData;
    return kpiData.filter((d) => d.region === region);
  }, [region, kpiData]);

  const handleRunPrediction = async () => {
    if (region === 'All') {
        toast({
            variant: 'destructive',
            title: 'Region Selection Required',
            description: 'Please select a specific region to run predictions.',
        });
        return;
    }
    setIsLoading(true);
    setPredictions(null);
    try {
      const result = await predictSiteCongestion({ 
          region, 
          sites: filteredKpiData.map(({site_id, prb_util_percent, throughput_mbps, latency_ms}) => ({site_id, prb_util_percent, throughput_mbps, latency_ms}))
      });
      setPredictions(result);
    } catch (error) {
      console.error('Prediction failed:', error);
      toast({
        variant: 'destructive',
        title: 'Prediction Failed',
        description: 'The AI-powered prediction could not be completed.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const sitesForMap = useMemo(() => {
    const predictionMap = new Map(
      predictions?.congestedSites.map(p => [p.siteId, p])
    );

    return filteredKpiData.map(site => {
      const prediction = predictionMap.get(site.site_id);
      return {
        ...site,
        is_predicted: !!prediction,
        prediction_reason: prediction?.reason,
        prediction_confidence: prediction?.confidence,
      };
    });
  }, [filteredKpiData, predictions]);

  const handleProactiveAnalysis = (prediction: {siteId: string; reason: string}) => {
    const site = filteredKpiData.find(s => s.site_id === prediction.siteId);
    if (!site) return;

    // Create a synthetic "anomaly" object to pass to the RCA panel
    const target: ProactiveAnalysisTarget = {
      id: `PRED-${prediction.siteId}`,
      site_id: prediction.siteId,
      summary: `Proactive analysis based on predicted risk: "${prediction.reason}"`,
      kpis: [],
      history: [],
      region: site.region,
      severity: 'Major', // Predictions are implicitly major/critical
      start_ts: new Date().toISOString()
    };
    setSelectedAnalysis(target);
  };


  return (
    <SidebarInset>
      <div className="flex h-full flex-col">
        <AppHeader region={region} setRegion={setRegion} />
        <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-8 pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Site Predictions</h2>
              <p className="text-muted-foreground">
                Future-forward insights into network performance using geospatial AI.
              </p>
            </div>
            <Button onClick={handleRunPrediction} disabled={isLoading || region === 'All'}>
              <BrainCircuit className="mr-2 h-4 w-4" />
              {isLoading ? 'Generating Predictions...' : 'Generate Predictions'}
            </Button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 p-4 h-[480px]">
              <MapView region={region} sites={sitesForMap} />
            </Card>
            <Card className="lg:col-span-1 h-[480px]">
              <CardHeader>
                <CardTitle>Prediction Results</CardTitle>
              </CardHeader>
              <CardContent className="h-[400px] overflow-y-auto">
                {isLoading && (
                  <div className="space-y-4 pt-4">
                      <Skeleton className="h-20 w-full" />
                      <Skeleton className="h-20 w-full" />
                      <Skeleton className="h-20 w-full" />
                  </div>
                )}
                {!isLoading && !predictions && (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <BrainCircuit className="w-16 h-16 text-muted-foreground/50" />
                    <p className="mt-4 text-muted-foreground">
                      Select a region and click "Generate Predictions" to see future hotspots.
                    </p>
                  </div>
                )}
                {predictions && (
                    <div className="space-y-2">
                        {predictions.congestedSites.length > 0 ? predictions.congestedSites.map((pred, index) => (
                           <div key={index} className="p-3 border rounded-lg bg-background">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-2">
                                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                                    <p className="font-semibold text-sm">{pred.siteId}</p>
                                    </div>
                                    <Badge variant={pred.confidence > 0.8 ? 'destructive' : 'warning'}>
                                        {(pred.confidence * 100).toFixed(0)}% Conf.
                                    </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1 pl-6">{pred.reason}</p>
                                <div className="text-right mt-2">
                                  <Button size="sm" variant="outline" onClick={() => handleProactiveAnalysis(pred)}>
                                    <Sparkles className="mr-2 h-4 w-4" />
                                    Proactive Analysis
                                  </Button>
                                </div>
                           </div>
                        )) : (
                             <div className="flex flex-col items-center justify-center h-full text-center">
                                <CheckCircle className="w-16 h-16 text-green-500" />
                                <p className="mt-4 text-muted-foreground">
                                   No high-risk sites predicted for this region.
                                </p>
                             </div>
                        )}
                    </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      {selectedAnalysis && (
        <RcaPanel
          // The RcaPanel expects an Anomaly, so we cast our synthetic object
          anomaly={selectedAnalysis as Anomaly}
          isOpen={!!selectedAnalysis}
          onOpenChange={(open) => {
            if (!open) setSelectedAnalysis(null);
          }}
        />
      )}
    </SidebarInset>
  );
}
