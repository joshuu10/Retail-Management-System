'use client';

import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';
import { Activity, AlertTriangle, DollarSign, ShoppingCart } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

function Kpi({ label, value, icon: Icon }: { label: string; value: string; icon: typeof DollarSign }) {
  return (
    <Card className='rounded-2xl'>
      <div className='flex items-center justify-between'>
        <p className='text-sm text-[hsl(var(--muted-foreground))]'>{label}</p>
        <Icon size={18} className='text-[hsl(var(--primary))]' />
      </div>
      <p className='mt-3 text-3xl font-bold'>{value}</p>
    </Card>
  );
}

export default function DashboardPage() {
  const { token, activeWorkspace } = useAuthStore();

  const dashboardQuery = useQuery({
    queryKey: ['dashboard', activeWorkspace?.id],
    queryFn: () => apiClient.dashboard(token!, activeWorkspace!.id),
    enabled: !!token && !!activeWorkspace,
  });

  const trendQuery = useQuery({
    queryKey: ['sales-trend', activeWorkspace?.id],
    queryFn: () => apiClient.reportTrend(token!, activeWorkspace!.id),
    enabled: !!token && !!activeWorkspace,
  });

  if (!activeWorkspace) {
    return <EmptyState title='No workspace selected' body='Select a workspace to view role-aware dashboards and activity.' />;
  }

  if (dashboardQuery.isLoading || trendQuery.isLoading) {
    return (
      <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
        <Skeleton className='h-32' /><Skeleton className='h-32' /><Skeleton className='h-32' /><Skeleton className='h-32' />
      </div>
    );
  }

  if (dashboardQuery.isError || trendQuery.isError) {
    return <EmptyState title='Dashboard failed to load' body='Please verify API availability and workspace permissions.' />;
  }

  const data = dashboardQuery.data!;
  const trend = trendQuery.data!.trend;

  return (
    <div className='space-y-6'>
      <section className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
        <Kpi label="Today's Sales" value={`$${data.today_sales_total.toFixed(2)}`} icon={DollarSign} />
        <Kpi label='Transactions' value={String(data.today_transactions)} icon={ShoppingCart} />
        <Kpi label='Low Stock Items' value={String(data.low_stock_count)} icon={AlertTriangle} />
        <Kpi label='Unread Alerts' value={String(data.alerts_count)} icon={Activity} />
      </section>

      <section className='grid gap-4 xl:grid-cols-3'>
        <Card className='xl:col-span-2'>
          <h2 className='text-lg font-semibold'>Revenue Trend</h2>
          <p className='text-sm text-[hsl(var(--muted-foreground))]'>30-day view with transaction density.</p>
          <div className='mt-4 h-80'>
            <ResponsiveContainer width='100%' height='100%'>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id='rev' x1='0' x2='0' y1='0' y2='1'>
                    <stop offset='5%' stopColor='hsl(var(--primary))' stopOpacity={0.4} />
                    <stop offset='95%' stopColor='hsl(var(--primary))' stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray='3 3' opacity={0.2} />
                <XAxis dataKey='day' />
                <YAxis />
                <Tooltip />
                <Area type='monotone' dataKey='revenue' stroke='hsl(var(--primary))' fill='url(#rev)' />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className='text-lg font-semibold'>Recent Activity</h2>
          <div className='mt-4 space-y-3'>
            {data.recent_sales.map((sale) => (
              <div key={sale.id} className='rounded-xl border border-[hsl(var(--border))] p-3'>
                <p className='text-sm font-semibold'>{sale.sale_number}</p>
                <p className='text-xs text-[hsl(var(--muted-foreground))]'>${Number(sale.grand_total).toFixed(2)} • {sale.status}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}


