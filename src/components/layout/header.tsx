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
import { Bot } from 'lucide-react';


interface AppHeaderProps {
  region: Region;
  setRegion: (region: Region) => void;
}

export default function AppHeader({ region, setRegion }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6">
       <div className="flex items-center gap-2">
          <Bot className="h-8 w-8 text-primary sm:hidden" />
          <div className="flex flex-col">
            <h1 className="text-lg font-semibold md:text-2xl">TelcoInsights</h1>
          </div>
        </div>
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
    </header>
  );
}
