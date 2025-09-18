
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { SidebarProvider } from '@/components/ui/sidebar';
import AppSidebar from '@/components/layout/sidebar';
import { TicketProvider } from '@/context/ticket-context';
import { cookies } from 'next/headers';
import { cn } from '@/lib/utils';


export const metadata: Metadata = {
  title: 'TelcoInsights',
  description: 'Network Development & Optimization Prototype',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = cookies().get('theme')?.value || 'light';

  return (
    <html lang="en" suppressHydrationWarning className={cn(theme)}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <TicketProvider>
          <SidebarProvider>
            <AppSidebar />
            {children}
          </SidebarProvider>
        </TicketProvider>
        <Toaster />
      </body>
    </html>
  );
}
