'use client';

import { Card } from '@/components/ui/card';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';

export default function AuditPage() {
  const { token, activeWorkspace } = useAuthStore();
  const query = useQuery({
    queryKey: ['audit', activeWorkspace?.id],
    queryFn: () => apiClient.auditLogs(token!, activeWorkspace!.id) as Promise<any>,
    enabled: !!token && !!activeWorkspace,
  });

  return (
    <Card>
      <h1 className='text-2xl font-bold'>Audit Logs</h1>
      <p className='mb-4 text-sm text-[hsl(var(--muted-foreground))]'>Sensitive and privileged actions across workspace and branch context.</p>
      <div className='space-y-2'>
        {(query.data?.data ?? []).map((item: any) => (
          <div key={item.id} className='rounded-xl border border-[hsl(var(--border))] p-3'>
            <p className='font-semibold'>{item.action}</p>
            <p className='text-xs text-[hsl(var(--muted-foreground))]'>{item.entity_type} #{item.entity_id ?? '-'}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}


