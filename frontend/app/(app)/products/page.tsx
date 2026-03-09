'use client';

import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

export default function ProductsPage() {
  const { token, activeWorkspace } = useAuthStore();
  const [search, setSearch] = useState('');

  const query = useQuery({
    queryKey: ['products', activeWorkspace?.id],
    queryFn: () => apiClient.products(token!, activeWorkspace!.id),
    enabled: !!token && !!activeWorkspace,
  });

  const rows = useMemo(() => {
    const data = query.data?.data ?? [];
    if (!search) return data;
    return data.filter((item: any) => item.name.toLowerCase().includes(search.toLowerCase()) || item.sku.toLowerCase().includes(search.toLowerCase()));
  }, [query.data, search]);

  if (!activeWorkspace) return <EmptyState title='No workspace selected' body='Choose a workspace to load products.' />;

  return (
    <Card>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <h1 className='text-2xl font-bold'>Products</h1>
          <p className='text-sm text-[hsl(var(--muted-foreground))]'>SKU, pricing, medicine flags, and status.</p>
        </div>
        <Input placeholder='Search by name or SKU...' className='max-w-sm' value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className='overflow-x-auto rounded-xl border border-[hsl(var(--border))]'>
        <table className='w-full text-sm'>
          <thead className='bg-[hsl(var(--muted))] text-left'>
            <tr>
              <th className='p-3'>Product</th><th className='p-3'>SKU</th><th className='p-3'>Type</th><th className='p-3'>Price</th><th className='p-3'>Reorder</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row: any) => (
              <tr key={row.id} className='border-t border-[hsl(var(--border))]'>
                <td className='p-3 font-medium'>{row.name}</td>
                <td className='p-3'>{row.sku}</td>
                <td className='p-3'>{row.is_medicine ? 'Medicine' : 'General'}</td>
                <td className='p-3'>${Number(row.price).toFixed(2)}</td>
                <td className='p-3'>{row.reorder_level}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}


