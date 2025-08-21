
'use client';

import { useContext } from 'react';
import { SidebarInset } from '@/components/ui/sidebar';
import AppHeader from '@/components/layout/header';
import { TicketTable } from '@/components/tickets/ticket-table';
import { TicketContext } from '@/context/ticket-context';
import { Region } from '@/types';
import { useState } from 'react';


export default function TicketsPage() {
  const { tickets, updateTicketStatus } = useContext(TicketContext);
  // This state is here to satisfy the AppHeader props, but is not used for filtering on this page.
  const [region, setRegion] = useState<Region>('All');

  return (
    <SidebarInset>
      <div className="flex h-full flex-col">
        <AppHeader region={region} setRegion={setRegion} />
        <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-8 pt-6">
          <h2 className="text-2xl font-bold tracking-tight">Ticket Management</h2>
          <p className="text-muted-foreground">
            View, track, and manage all network incident tickets.
          </p>
          <TicketTable data={tickets} onUpdateStatus={updateTicketStatus} />
        </main>
      </div>
    </SidebarInset>
  );
}
