'use client';

import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

export default function PurchasesPage() {
  const { token, activeWorkspace } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    branch_id: '1',
    product_id: '',
    quantity: '1',
    unit_cost: '0',
    tax_rate: '0',
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ status: 'received', payment_status: 'unpaid' });
  const query = useQuery({
    queryKey: ['purchases', activeWorkspace?.id],
    queryFn: () => apiClient.purchases(token!, activeWorkspace!.id) as Promise<any>,
    enabled: !!token && !!activeWorkspace,
  });

  if (!activeWorkspace) {
    return <EmptyState title='No workspace selected' body='Choose a workspace to view purchases.' />;
  }

  return (
    <Card>
      <h1 className='text-2xl font-bold'>Purchases</h1>
      <p className='mb-4 text-sm text-[hsl(var(--muted-foreground))]'>Received stock, payment status, and supplier-linked intake logs.</p>
      <div className='mb-4 grid gap-2 rounded-xl border border-[hsl(var(--border))] p-3 md:grid-cols-6'>
        <Input placeholder='Branch ID' value={form.branch_id} onChange={(e) => setForm((p) => ({ ...p, branch_id: e.target.value }))} />
        <Input placeholder='Product ID' value={form.product_id} onChange={(e) => setForm((p) => ({ ...p, product_id: e.target.value }))} />
        <Input placeholder='Qty' value={form.quantity} onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))} />
        <Input placeholder='Unit Cost' value={form.unit_cost} onChange={(e) => setForm((p) => ({ ...p, unit_cost: e.target.value }))} />
        <Input placeholder='Tax %' value={form.tax_rate} onChange={(e) => setForm((p) => ({ ...p, tax_rate: e.target.value }))} />
        <Button disabled={saving || !form.product_id} onClick={createPurchase}>{saving ? 'Receiving...' : 'Receive Stock'}</Button>
      </div>
      <div className='overflow-x-auto rounded-xl border border-[hsl(var(--border))]'>
        <table className='w-full text-sm'>
          <thead className='bg-[hsl(var(--muted))] text-left'>
            <tr>
              <th className='p-3'>Reference</th>
              <th className='p-3'>Status</th>
              <th className='p-3'>Payment</th>
              <th className='p-3'>Grand Total</th>
              <th className='p-3'>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(query.data?.data ?? []).map((item: any) => (
              <tr key={item.id} className='border-t border-[hsl(var(--border))]'>
                <td className='p-3 font-semibold'>{item.reference}</td>
                <td className='p-3'>
                  {editingId === item.id ? (
                    <Input value={editForm.status} onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))} />
                  ) : item.status}
                </td>
                <td className='p-3'>
                  {editingId === item.id ? (
                    <Input value={editForm.payment_status} onChange={(e) => setEditForm((p) => ({ ...p, payment_status: e.target.value }))} />
                  ) : item.payment_status}
                </td>
                <td className='p-3'>${Number(item.grand_total).toFixed(2)}</td>
                <td className='p-3'>
                  <div className='flex gap-2'>
                    {editingId === item.id ? (
                      <>
                        <Button className='h-8' onClick={() => saveEdit(item.id)}>Save</Button>
                        <Button className='h-8 bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]' onClick={() => setEditingId(null)}>Cancel</Button>
                      </>
                    ) : (
                      <>
                        <Button
                          className='h-8 bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]'
                          onClick={() => {
                            setEditingId(item.id);
                            setEditForm({ status: item.status, payment_status: item.payment_status });
                          }}
                        >
                          Edit
                        </Button>
                        <Button className='h-8 bg-red-500 text-white' onClick={() => remove(item.id)}>Delete</Button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );

  async function createPurchase() {
    if (!token || !activeWorkspace || !form.product_id) return;
    setSaving(true);
    try {
      await apiClient.createPurchase(token, activeWorkspace.id, {
        branch_id: Number(form.branch_id),
        items: [
          {
            product_id: Number(form.product_id),
            quantity: Number(form.quantity),
            unit_cost: Number(form.unit_cost),
            tax_rate: Number(form.tax_rate),
          },
        ],
      });
      setForm((p) => ({ ...p, product_id: '', quantity: '1', unit_cost: '0', tax_rate: '0' }));
      await query.refetch();
    } finally {
      setSaving(false);
    }
  }

  async function saveEdit(id: number) {
    if (!token || !activeWorkspace) return;
    await apiClient.updatePurchase(token, activeWorkspace.id, id, editForm);
    setEditingId(null);
    await query.refetch();
  }

  async function remove(id: number) {
    if (!token || !activeWorkspace) return;
    await apiClient.deletePurchase(token, activeWorkspace.id, id);
    await query.refetch();
  }
}
