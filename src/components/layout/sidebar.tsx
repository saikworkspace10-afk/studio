
'use client';

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import {
  LayoutDashboard,
  AlertTriangle,
  Settings,
  Bot,
  Ticket,
  BrainCircuit,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Bot className="h-8 w-8 text-primary" />
          <div className="flex flex-col">
            <h2 className="text-lg font-semibold">TelcoInsights</h2>
            <p className="text-xs text-muted-foreground">Network Intelligence</p>
          </div>
        </div>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="/">
              <SidebarMenuButton
                isActive={pathname === '/'}
                tooltip="Dashboard"
              >
                <LayoutDashboard />
                <span>Dashboard</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <Link href="/anomalies">
              <SidebarMenuButton isActive={pathname === '/anomalies'} tooltip="AI Insights">
                <AlertTriangle />
                <span>AI Insights</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <Link href="/site-predictions">
              <SidebarMenuButton isActive={pathname === '/site-predictions'} tooltip="Predictions">
                <BrainCircuit />
                <span>Predictions</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <Link href="/tickets">
              <SidebarMenuButton isActive={pathname === '/tickets'} tooltip="Tickets">
                <Ticket />
                <span>Tickets</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <Separator className="my-2" />
        <SidebarMenu>
          <SidebarMenuItem>
              <SidebarMenuButton disabled isActive={false} tooltip="Settings">
                <Settings />
                <span>Settings</span>
              </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
