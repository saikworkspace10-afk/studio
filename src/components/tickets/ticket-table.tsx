
'use client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Ticket, TicketStatus } from '@/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '../ui/button';
import { MoreHorizontal } from 'lucide-react';

interface TicketTableProps {
  data: Ticket[];
  onUpdateStatus: (ticketId: string, status: TicketStatus) => void;
}

export function TicketTable({ data, onUpdateStatus }: TicketTableProps) {
  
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

  const getStatusVariant = (status: TicketStatus) => {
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

  const handleStatusChange = (ticketId: string, status: TicketStatus) => {
    onUpdateStatus(ticketId, status);
  };

  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ticket ID</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Site</TableHead>
            <TableHead>Severity</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((ticket) => (
            <TableRow key={ticket.id}>
              <TableCell className="font-medium">{ticket.id}</TableCell>
              <TableCell className="max-w-sm truncate">{ticket.title}</TableCell>
              <TableCell>{ticket.site_id}</TableCell>
              <TableCell>
                <Badge variant={getSeverityVariant(ticket.severity)}>{ticket.severity}</Badge>
              </TableCell>
              <TableCell>
                <Select
                  value={ticket.status}
                  onValueChange={(value) => handleStatusChange(ticket.id, value as TicketStatus)}
                >
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Set Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="Stopped">Stopped</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell>{new Date(ticket.created_at).toLocaleDateString()}</TableCell>
            </TableRow>
          ))}
          {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No tickets found.
                </TableCell>
              </TableRow>
            )}
        </TableBody>
      </Table>
    </div>
  );
}
