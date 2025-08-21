
'use client';
import { createContext, useState, ReactNode, useCallback } from 'react';
import type { Ticket, TicketStatus } from '@/types';

interface TicketContextType {
  tickets: Ticket[];
  addTicket: (ticket: Ticket) => void;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => void;
}

export const TicketContext = createContext<TicketContextType>({
  tickets: [],
  addTicket: () => {},
  updateTicketStatus: () => {},
});

export const TicketProvider = ({ children }: { children: ReactNode }) => {
  const [tickets, setTickets] = useState<Ticket[]>([]);

  const addTicket = useCallback((ticket: Ticket) => {
    setTickets((prevTickets) => [...prevTickets, ticket]);
  }, []);

  const updateTicketStatus = useCallback((ticketId: string, status: TicketStatus) => {
    setTickets((prevTickets) =>
      prevTickets.map((ticket) =>
        ticket.id === ticketId ? { ...ticket, status } : ticket
      )
    );
  }, []);

  return (
    <TicketContext.Provider value={{ tickets, addTicket, updateTicketStatus }}>
      {children}
    </TicketContext.Provider>
  );
};
