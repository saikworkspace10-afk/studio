
'use client';
import { useState, useEffect, useContext } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { generateTicket, GenerateTicketOutput } from '@/ai/flows/ai-assisted-ticketing';
import type { Anomaly } from '@/types';
import { TicketContext } from '@/context/ticket-context';
import { Bot, Ticket } from 'lucide-react';

interface TicketingDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  anomaly: Anomaly;
  rcaResult: { 
    causes: string[];
    actions: { name: string; impact: string; confidence: number }[];
  };
}

export function TicketingDialog({ isOpen, onOpenChange, anomaly, rcaResult }: TicketingDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [ticketContent, setTicketContent] = useState<GenerateTicketOutput | null>(null);
  const { addTicket } = useContext(TicketContext);


  useEffect(() => {
    if (isOpen) {
      const fetchTicketContent = async () => {
        setIsLoading(true);
        setTicketContent(null);
        try {
          const result = await generateTicket({
            siteId: anomaly.site_id,
            rcaSummary: rcaResult.causes.join(' '),
            recommendedActions: rcaResult.actions.map(a => a.name).join(', '),
          });
          setTicketContent(result);
        } catch (error) {
          console.error('Ticket generation failed:', error);
          toast({
            variant: 'destructive',
            title: 'Ticket Generation Failed',
            description: 'Could not generate ticket content.',
          });
          onOpenChange(false);
        } finally {
          setIsLoading(false);
        }
      };
      fetchTicketContent();
    }
  }, [isOpen, anomaly, rcaResult, toast, onOpenChange]);

  const handleCreateTicket = () => {
    if(!ticketContent) return;

    const newTicket = {
      id: `TICKET-${Date.now()}`,
      title: ticketContent.ticketTitle,
      description: ticketContent.ticketDescription,
      site_id: anomaly.site_id,
      severity: anomaly.severity,
      status: 'In Progress' as const,
      created_at: new Date().toISOString(),
    };
    
    addTicket(newTicket);

    toast({
      title: 'Ticket Created',
      description: `Ticket ${newTicket.id} for site ${anomaly.site_id} has been successfully created.`,
    });
    onOpenChange(false);
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create New Ticket</DialogTitle>
          <DialogDescription>
            AI-generated ticket for anomaly <span className="font-semibold text-primary">{anomaly.id}</span>. Review and submit.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          {isLoading ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-10 w-full" />
              </div>
               <div className="space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-24 w-full" />
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="title">Ticket Title</Label>
                <Input id="title" value={ticketContent?.ticketTitle || ''} onChange={(e) => setTicketContent(prev => prev ? {...prev, ticketTitle: e.target.value} : null)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description & Steps</Label>
                <Textarea id="description" value={ticketContent?.ticketDescription || ''} onChange={(e) => setTicketContent(prev => prev ? {...prev, ticketDescription: e.target.value} : null)} rows={10} />
              </div>
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleCreateTicket} disabled={isLoading || !ticketContent}>
            {isLoading ? <Bot className="mr-2 h-4 w-4 animate-spin" /> : <Ticket className="mr-2 h-4 w-4" />}
            {isLoading ? 'Generating...' : 'Create Ticket'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
