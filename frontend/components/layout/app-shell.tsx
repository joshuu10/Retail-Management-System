'use client';

import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { CommandPalette } from '@/components/layout/command-palette';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className='min-h-screen lg:flex'>
      <Sidebar />
      <main className='mx-auto w-full max-w-[1600px] p-4 lg:p-8'>
        <Topbar />
        {children}
      </main>
      <CommandPalette />
    </div>
  );
}


