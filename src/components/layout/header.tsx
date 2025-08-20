'use client';

import type { Region } from '@/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ThemeToggle } from '@/components/theme-toggle';
import { SidebarTrigger } from '../ui/sidebar';

interface AppHeaderProps {
  region: Region;
  setRegion: (region: Region) => void;
}

export default function AppHeader({ region, setRegion }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <div className="flex w-full items-center gap-4">
        <h1 className="text-xl font-semibold md:text-2xl">Dashboard</h1>
        <div className="ml-auto flex items-center gap-4">
          <Select value={region} onValueChange={(value) => setRegion(value as Region)}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Select Region" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Regions</SelectItem>
              <SelectItem value="Hyderabad_CBD">Hyderabad CBD</SelectItem>
              <SelectItem value="Bangalore_Koramangala">Bangalore Koramangala</SelectItem>
              <SelectItem value="Mumbai_BKC">Mumbai BKC</SelectItem>
              <SelectItem value="Delhi_CP">Delhi CP</SelectItem>
            </SelectContent>
          </Select>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
