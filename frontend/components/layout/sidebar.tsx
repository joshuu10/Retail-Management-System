'use client';

import { Bell, Boxes, BriefcaseBusiness, ClipboardList, FileBarChart, LayoutDashboard, ReceiptText, Settings, ShieldCheck, Store, Truck } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WorkspaceSwitcher } from './workspace-switcher';

const nav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/products', label: 'Products', icon: Boxes },
  { href: '/inventory', label: 'Inventory', icon: Store },
  { href: '/suppliers', label: 'Suppliers', icon: Truck },
  { href: '/purchases', label: 'Purchases', icon: ClipboardList },
  { href: '/pos', label: 'POS', icon: ReceiptText },
  { href: '/personnel', label: 'Personnel', icon: BriefcaseBusiness },
  { href: '/reports', label: 'Reports', icon: FileBarChart },
  { href: '/notifications', label: 'Alerts', icon: Bell },
  { href: '/audit', label: 'Audit', icon: ShieldCheck },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className='surface hidden w-72 shrink-0 rounded-r-3xl border-l-0 p-4 lg:block'>
      <div className='mb-6 flex items-center gap-2 px-2'>
        <div className='h-10 w-10 rounded-xl bg-[hsl(var(--primary))]' />
        <div>
          <p className='text-sm font-semibold tracking-wide'>Retail and Pharmacy</p>
          <p className='text-xs text-[hsl(var(--muted-foreground))]'>Enterprise Suite</p>
        </div>
      </div>

      <WorkspaceSwitcher />

      <nav className='mt-6 space-y-1'>
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname?.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${active ? 'bg-[hsl(var(--primary))]/15 text-[hsl(var(--primary))]' : 'hover:bg-[hsl(var(--muted))]'}`}>
              <Icon size={16} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className='mt-8 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--muted))] p-3'>
        <p className='text-xs font-semibold uppercase tracking-wide text-[hsl(var(--muted-foreground))]'>Quick Action</p>
        <p className='mt-1 text-sm font-semibold'>Open Command Palette</p>
        <p className='text-xs text-[hsl(var(--muted-foreground))]'>Use Ctrl + K</p>
      </div>
    </aside>
  );
}


