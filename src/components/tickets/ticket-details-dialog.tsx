
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Ticket } from '@/types';

interface TicketDetailsDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  ticket: Ticket;
}

export function TicketDetailsDialog({ isOpen, onOpenChange, ticket }: TicketDetailsDialogProps) {
  const getSeverityVariant = (severity: Ticket['severity']) => {
    switch (severity) {
      case 'Critical':
        return 'destructive';
      case 'Major':
        return 'warning';
      default:
        return 'outline';
    }
  };

  const getStatusVariant = (status: Ticket['status']) => {
    switch (status) {
      case 'Completed':
        return 'default';
      case 'In Progress':
        return 'secondary';
      case 'Stopped':
        return 'destructive';
      default:
        return 'outline';
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Ticket Details</DialogTitle>
          <DialogDescription>
            Viewing details for ticket <span className="font-semibold text-primary">{ticket.id}</span>
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto pr-6 -mr-6">
            <div className="space-y-1">
                <h4 className="font-semibold">Title</h4>
                <p className="text-sm text-muted-foreground">{ticket.title}</p>
            </div>
             <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                    <h4 className="font-semibold">Site ID</h4>
                    <p className="text-sm text-muted-foreground">{ticket.site_id}</p>
                </div>
                <div className="space-y-1">
                    <h4 className="font-semibold">Severity</h4>
                    <p><Badge variant={getSeverityVariant(ticket.severity)}>{ticket.severity}</Badge></p>
                </div>
                <div className="space-y-1">
                    <h4 className="font-semibold">Status</h4>
                    <p><Badge variant={getStatusVariant(ticket.status)}>{ticket.status}</Badge></p>
                </div>
             </div>
             <div className="space-y-1">
                <h4 className="font-semibold">Description</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{ticket.description}</p>
            </div>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
