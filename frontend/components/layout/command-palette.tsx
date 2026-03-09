'use client';

import { Command } from 'cmdk';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const shortcuts = [
  { label: 'Go to Dashboard', href: '/dashboard' },
  { label: 'Open POS', href: '/pos' },
  { label: 'View Products', href: '/products' },
  { label: 'View Reports', href: '/reports' },
  { label: 'Open Alerts', href: '/notifications' },
];

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };

    document.addEventListener('keydown', listener);
    return () => document.removeEventListener('keydown', listener);
  }, []);

  if (!open) return null;

  return (
    <div className='fixed inset-0 z-50 bg-black/40 backdrop-blur-sm' onClick={() => setOpen(false)}>
      <div className='mx-auto mt-24 w-full max-w-xl rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-3 shadow-2xl' onClick={(event) => event.stopPropagation()}>
        <Command label='Quick actions'>
          <Command.Input className='h-10 w-full rounded-xl border border-[hsl(var(--border))] px-3 outline-none' placeholder='Type a command...' />
          <Command.List className='mt-3 max-h-72 overflow-auto'>
            <Command.Empty className='p-3 text-sm text-[hsl(var(--muted-foreground))]'>No results found.</Command.Empty>
            {shortcuts.map((item) => (
              <Command.Item key={item.href} onSelect={() => { router.push(item.href); setOpen(false); }} className='cursor-pointer rounded-xl px-3 py-2 text-sm data-[selected=true]:bg-[hsl(var(--muted))]'>
                {item.label}
              </Command.Item>
            ))}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}


