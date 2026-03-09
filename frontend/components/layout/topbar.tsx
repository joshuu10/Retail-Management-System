'use client';

import { Input } from '@/components/ui/input';
import { Moon, Search, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

export function Topbar() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className='mb-6 flex items-center justify-between gap-4'>
      <div className='relative w-full max-w-xl'>
        <Search size={16} className='absolute left-3 top-3 text-[hsl(var(--muted-foreground))]' />
        <Input className='pl-9' placeholder='Search products, sales, suppliers, users...' />
      </div>

      <button className='surface rounded-xl p-2' onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
        {resolvedTheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </header>
  );
}


