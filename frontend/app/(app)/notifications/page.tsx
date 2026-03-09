'use client';

import { Card } from '@/components/ui/card';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';

export default function NotificationsPage() {
  const { token, activeWorkspace } = useAuthStore();
  const query = useQuery({
    queryKey: ['notifications', activeWorkspace?.id],
    queryFn: () => apiClient.notifications(token!, activeWorkspace!.id) as Promise<any>,
    enabled: !!token && !!activeWorkspace,
  });

  return (
    <Card>
      <h1 className='text-2xl font-bold'>Notification Center</h1>
      <p className='mb-4 text-sm text-[hsl(var(--muted-foreground))]'>Low stock, expiry, and operational alerts.</p>
      <div className='space-y-2'>
        {(query.data?.data ?? []).map((item: any) => (
          <div key={item.id} className='rounded-xl border border-[hsl(var(--border))] p-3'>
            <p className='font-semibold'>{item.title}</p>
            <p className='text-sm text-[hsl(var(--muted-foreground))]'>{item.body}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}


