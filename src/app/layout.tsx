import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { Bot } from 'lucide-react';

export const metadata: Metadata = {
  title: 'TelcoInsights',
  description: 'Network Development & Optimization Prototype',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <div className="flex min-h-screen w-full flex-col bg-muted/40">
          <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
            <div className="flex h-16 shrink-0 items-center justify-center">
              <Bot className="h-8 w-8 text-primary" />
            </div>
          </aside>
          <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
            {children}
          </div>
        </div>
        <Toaster />
      </body>
    </html>
  );
}
