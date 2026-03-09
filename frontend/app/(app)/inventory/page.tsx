'use client';

import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';

export default function InventoryPage() {
  const { token, activeWorkspace } = useAuthStore();

  const query = useQuery({
    queryKey: ['stocks', activeWorkspace?.id],
    queryFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1'}/inventory/stocks`, {
        headers: { Authorization: `Bearer ${token}`, 'X-Workspace-Id': String(activeWorkspace?.id) },
      });
      const payload = await response.json();
      return payload.data;
    },
    enabled: !!token && !!activeWorkspace,
  });

  if (!activeWorkspace) return <EmptyState title='No workspace selected' body='Select a workspace to view inventory by branch.' />;

  return (
    <Card>
      <h1 className='text-2xl font-bold'>Inventory by Branch</h1>
      <p className='mb-4 text-sm text-[hsl(var(--muted-foreground))]'>Low-stock visibility and branch-level stock control.</p>
      <div className='space-y-2'>
        {(query.data?.data ?? []).map((row: any) => (
          <div key={row.id} className='flex items-center justify-between rounded-xl border border-[hsl(var(--border))] p-3'>
            <div>
              <p className='font-semibold'>{row.product_name}</p>
              <p className='text-xs text-[hsl(var(--muted-foreground))]'>{row.branch_name} • {row.sku}</p>
            </div>
            <p className={`text-sm font-semibold ${Number(row.quantity) <= Number(row.reorder_level) ? 'text-red-500' : ''}`}>{row.quantity}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}


