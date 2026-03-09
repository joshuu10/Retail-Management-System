'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useState } from 'react';

interface CartLine {
  product_id: number;
  name: string;
  quantity: number;
  unit_price: number;
}

export default function PosPage() {
  const { token, activeWorkspace } = useAuthStore();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  async function addBySearch() {
    if (!token || !activeWorkspace || !search) return;
    const payload = await apiClient.products(token, activeWorkspace.id);
    const item = payload.data.find((row: any) => row.sku === search || row.name.toLowerCase().includes(search.toLowerCase()));
    if (!item) return;

    setCart((prev) => {
      const exists = prev.find((row) => row.product_id === item.id);
      if (exists) {
        return prev.map((row) => (row.product_id === item.id ? { ...row, quantity: row.quantity + 1 } : row));
      }
      return [...prev, { product_id: item.id, name: item.name, quantity: 1, unit_price: Number(item.price) }];
    });
    setSearch('');
  }

  async function checkout() {
    if (!token || !activeWorkspace || cart.length === 0) return;
    setLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1'}/sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'X-Workspace-Id': String(activeWorkspace.id) },
        body: JSON.stringify({
          branch_id: 1,
          items: cart.map((row) => ({ ...row, tax_rate: 0 })),
          payments: [{ method: 'cash', amount: cart.reduce((sum, row) => sum + row.quantity * row.unit_price, 0) }],
        }),
      });
      if (!response.ok) throw new Error('Checkout failed');
      setCart([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className='grid gap-4 xl:grid-cols-5'>
      <Card className='xl:col-span-3'>
        <h1 className='text-2xl font-bold'>Point of Sale</h1>
        <p className='mb-4 text-sm text-[hsl(var(--muted-foreground))]'>Barcode/SKU-first checkout for cashier speed.</p>
        <div className='flex gap-2'>
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Scan barcode or type SKU/product...' />
          <Button onClick={addBySearch}>Add</Button>
        </div>
        <div className='mt-4 space-y-2'>
          {cart.map((line) => (
            <div key={line.product_id} className='flex items-center justify-between rounded-xl border border-[hsl(var(--border))] p-3'>
              <p>{line.name}</p>
              <p>{line.quantity} x ${line.unit_price.toFixed(2)}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className='xl:col-span-2'>
        <h2 className='text-xl font-semibold'>Cart Summary</h2>
        <p className='mt-2 text-3xl font-bold'>${cart.reduce((sum, row) => sum + row.quantity * row.unit_price, 0).toFixed(2)}</p>
        <Button className='mt-6 w-full' onClick={checkout} disabled={loading || cart.length === 0}>{loading ? 'Processing...' : 'Checkout'}</Button>
      </Card>
    </div>
  );
}


