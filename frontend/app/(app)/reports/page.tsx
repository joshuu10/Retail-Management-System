'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function ReportsPage() {
  const { token, activeWorkspace } = useAuthStore();
  const query = useQuery({
    queryKey: ['reports-trend', activeWorkspace?.id],
    queryFn: () => apiClient.reportTrend(token!, activeWorkspace!.id),
    enabled: !!token && !!activeWorkspace,
  });

  return (
    <Card>
      <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h1 className='text-2xl font-bold'>Analytics Reports</h1>
          <p className='text-sm text-[hsl(var(--muted-foreground))]'>Daily sales trend with drill-down-ready data.</p>
        </div>
        <div className='flex gap-2'>
          <Button className='h-9' onClick={() => downloadExport('csv')}>Export CSV</Button>
          <Button className='h-9' onClick={() => downloadExport('pdf')}>Export PDF</Button>
        </div>
      </div>
      <div className='h-[420px]'>
        <ResponsiveContainer width='100%' height='100%'>
          <BarChart data={query.data?.trend ?? []}>
            <CartesianGrid strokeDasharray='3 3' opacity={0.25} />
            <XAxis dataKey='day' />
            <YAxis />
            <Tooltip />
            <Bar dataKey='revenue' fill='hsl(var(--primary))' radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );

  async function downloadExport(type: 'csv' | 'pdf') {
    if (!token || !activeWorkspace) return;
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1'}/reports/sales-trend/export/${type}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Workspace-Id': String(activeWorkspace.id),
      },
    });
    if (!response.ok) return;
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `sales-trend.${type}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }
}


