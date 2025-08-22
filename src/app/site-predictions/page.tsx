'use client';
import { useState } from 'react';
import { SidebarInset } from '@/components/ui/sidebar';
import AppHeader from '@/components/layout/header';
import type { Region } from '@/types';
import { Card } from '@/components/ui/card';

export default function SitePredictionsPage() {
  // This state is here to satisfy the AppHeader props, but is not used for filtering on this page.
  const [region, setRegion] = useState<Region>('All');

  return (
    <SidebarInset>
      <div className="flex h-full flex-col">
        <AppHeader region={region} setRegion={setRegion} />
        <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-8 pt-6">
          <h2 className="text-2xl font-bold tracking-tight">Site Predictions</h2>
          <p className="text-muted-foreground">
            Future-forward insights into network performance using geospatial AI.
          </p>
          <Card className="mt-4 flex h-96 items-center justify-center">
            <p className="text-muted-foreground">
              Predictive map will be implemented here.
            </p>
          </Card>
        </main>
      </div>
    </SidebarInset>
  );
}
