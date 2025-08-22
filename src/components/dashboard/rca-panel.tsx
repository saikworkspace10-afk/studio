
'use client';
import { useState, useEffect } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Bot, Sparkles, Ticket, Lightbulb, AlertTriangle, Zap, CheckCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { aiPoweredRCA, AIPoweredRCAOutput } from '@/ai/flows/ai-powered-rca';
import { recommendActions, RecommendActionsOutput } from '@/ai/flows/recommend-actions';
import { TicketingDialog } from './ticketing-dialog';
import type { Anomaly } from '@/types';
import HistoricalKpiChart from './historical-kpi-chart';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from '@/components/ui/badge';

interface RcaPanelProps {
  anomaly: Anomaly | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

type RcaResult = {
  causes: string[];
  actions: { name: string; type: string; impact: string; confidence: number }[];
}

export function RcaPanel({ anomaly, isOpen, onOpenChange }: RcaPanelProps) {
  const { toast } = useToast();
  const [isCausesLoading, setIsCausesLoading] = useState(false);
  const [isActionsLoading, setIsActionsLoading] = useState(false);
  const [rcaResult, setRcaResult] = useState<Partial<RcaResult> | null>(null);
  const [isTicketDialogOpen, setIsTicketDialogOpen] = useState(false);

  useEffect(() => {
    // Reset state when panel is closed or anomaly changes
    if (!isOpen) {
      setRcaResult(null);
      setIsCausesLoading(false);
      setIsActionsLoading(false);
    }
  }, [isOpen]);

  const handleRunRca = async () => {
    if (!anomaly) return;

    setIsCausesLoading(true);
    setIsActionsLoading(true);
    setRcaResult(null);

    try {
      // Step 1: Get Causes
      const causesResult = await aiPoweredRCA({
        siteId: anomaly.site_id,
        anomalyDescription: anomaly.summary,
      });
      setRcaResult({ causes: causesResult.causes });
      setIsCausesLoading(false);

      // Step 2: Get Actions based on causes
      const actionsResult = await recommendActions({
        siteId: anomaly.site_id,
        causes: causesResult.causes,
      });
      setRcaResult(prev => ({ ...prev, actions: actionsResult.actions }));

    } catch (error) {
      console.error('RCA failed:', error);
      toast({
        variant: 'destructive',
        title: 'RCA Failed',
        description: 'The AI-powered analysis could not be completed.',
      });
    } finally {
      setIsCausesLoading(false);
      setIsActionsLoading(false);
    }
  };

  const getIconForActionType = (type: string) => {
    if (type.toLowerCase().includes('tilt')) return <AlertTriangle className="h-4 w-4 text-amber-500" />;
    if (type.toLowerCase().includes('add')) return <Zap className="h-4 w-4 text-blue-500" />;
    return <CheckCircle className="h-4 w-4 text-green-500" />;
  };

  const fullRcaResult = rcaResult && rcaResult.causes && rcaResult.actions ? rcaResult as RcaResult : null;

  return (
    <>
      <Sheet open={isOpen} onOpenChange={onOpenChange}>
        <SheetContent className="w-full flex flex-col sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>AI-Powered Root Cause Analysis</SheetTitle>
            <SheetDescription>
              Analyze anomaly <span className="font-semibold text-primary">{anomaly?.id}</span> for site{' '}
              <span className="font-semibold text-primary">{anomaly?.site_id}</span>.
            </SheetDescription>
          </SheetHeader>
          <Separator />
          <div className="flex-1 min-h-0 overflow-y-auto pr-6 -mr-6">
            <div className="space-y-4 pt-4">
              <div>
                <h4 className="font-semibold mb-2">Anomaly Details</h4>
                <p className="text-sm text-muted-foreground">{anomaly?.summary}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {anomaly?.kpis.map((kpi) => (
                    <div key={kpi.metric} className="text-xs border rounded-full px-2 py-0.5 bg-muted">
                      {kpi.metric}: {kpi.value} {kpi.unit}
                    </div>
                  ))}
                </div>
              </div>

              {anomaly?.history && (
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="item-1">
                    <AccordionTrigger className="text-sm font-semibold hover:no-underline">
                      View 24-Hour Trend
                    </AccordionTrigger>
                    <AccordionContent>
                      <HistoricalKpiChart history={anomaly.history} />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              )}
              
              {(isCausesLoading || rcaResult) && <Separator />}

              {(isCausesLoading) && (
                 <div className="space-y-2">
                    <h4 className="font-semibold mb-2 flex items-center gap-2"><Lightbulb className="w-4 h-4"/> Potential Causes</h4>
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-4 w-3/5 mt-2" />
                 </div>
              )}
              
              {rcaResult?.causes && (
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2"><Lightbulb className="w-4 h-4 text-yellow-500"/> Potential Causes</h4>
                  <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                      {rcaResult.causes.map((cause, index) => <li key={index}>{cause}</li>)}
                  </ul>
                </div>
              )}

              {isActionsLoading && (
                 <div className="space-y-2">
                    <h4 className="font-semibold mb-2 flex items-center gap-2"><CheckCircle className="w-4 h-4"/> Recommended Actions</h4>
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full mt-2" />
                 </div>
              )}

              {rcaResult?.actions && (
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500"/> Recommended Actions</h4>
                  <div className="space-y-2">
                      {rcaResult.actions.map((action, index) => (
                          <div key={index} className="p-3 border rounded-lg bg-background">
                              <div className="flex items-start justify-between">
                                  <div className="flex items-center gap-2">
                                    {getIconForActionType(action.type)}
                                    <p className="font-semibold text-sm">{action.name}</p>
                                  </div>
                                  <Badge variant={action.confidence > 0.8 ? 'default' : 'secondary'}>
                                      {(action.confidence * 100).toFixed(0)}% Conf.
                                  </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground mt-1 pl-6">{action.impact}</p>
                          </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <SheetFooter className="mt-auto pt-4 border-t -mb-6 pb-6 -ml-6 -mr-6 px-6">
            {fullRcaResult ? (
              <Button className="w-full" onClick={() => setIsTicketDialogOpen(true)}>
                <Ticket className="mr-2 h-4 w-4" /> Create Ticket
              </Button>
            ) : (
              <Button className="w-full" onClick={handleRunRca} disabled={isCausesLoading || isActionsLoading}>
                {isCausesLoading || isActionsLoading ? (
                  <Bot className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                {isCausesLoading || isActionsLoading ? 'Analyzing...' : 'Run AI Analysis'}
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
      {anomaly && fullRcaResult && (
         <TicketingDialog 
            isOpen={isTicketDialogOpen} 
            onOpenChange={setIsTicketDialogOpen}
            anomaly={anomaly}
            rcaResult={{ causes: fullRcaResult.causes, actions: fullRcaResult.actions.map(a => ({...a, impact: a.impact || '', confidence: a.confidence || 0})) }}
         />
      )}
    </>
  );
}
