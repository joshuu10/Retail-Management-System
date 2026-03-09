'use client';

import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export default function SettingsPage() {
  return (
    <div className='grid gap-4 xl:grid-cols-2'>
      <Card>
        <h1 className='text-2xl font-bold'>Workspace Settings</h1>
        <p className='mb-4 text-sm text-[hsl(var(--muted-foreground))]'>Branding, locale, currency, and receipt behavior.</p>
        <div className='space-y-3'>
          <div>
            <label className='mb-1 block text-sm font-medium'>Receipt Footer</label>
            <Input defaultValue='Thank you for your business.' />
          </div>
          <div>
            <label className='mb-1 block text-sm font-medium'>Timezone</label>
            <Input defaultValue='Africa/Dar_es_Salaam' />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className='text-xl font-semibold'>Notification Preferences</h2>
        <p className='mb-4 text-sm text-[hsl(var(--muted-foreground))]'>Enable channels and thresholds for alerts.</p>
        <div className='space-y-2 text-sm'>
          <p>Low stock threshold notifications: Enabled</p>
          <p>Near-expiry alerts: Enabled (Pharmacy)</p>
          <p>Daily summary digest: Enabled</p>
        </div>
      </Card>
    </div>
  );
}


