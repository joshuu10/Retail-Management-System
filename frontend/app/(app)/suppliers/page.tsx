'use client';

import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

export default function SuppliersPage() {
  const { token, activeWorkspace } = useAuthStore();
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '' });
  const query = useQuery({
    queryKey: ['suppliers', activeWorkspace?.id],
    queryFn: () => apiClient.suppliers(token!, activeWorkspace!.id) as Promise<any>,
    enabled: !!token && !!activeWorkspace,
  });

  if (!activeWorkspace) {
    return <EmptyState title='No workspace selected' body='Choose a workspace to view suppliers.' />;
  }

  return (
    <Card>
      <h1 className='text-2xl font-bold'>Suppliers</h1>
      <p className='mb-4 text-sm text-[hsl(var(--muted-foreground))]'>Supplier contacts, status, and purchasing history entry point.</p>
      <div className='mb-4 grid gap-2 rounded-xl border border-[hsl(var(--border))] p-3 md:grid-cols-4'>
        <Input placeholder='Supplier name' value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
        <Input placeholder='Email' value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
        <Input placeholder='Phone' value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
        <Button disabled={saving || !form.name.trim()} onClick={createSupplier}>{saving ? 'Saving...' : 'Create Supplier'}</Button>
      </div>
      <div className='space-y-2'>
        {(query.data?.data ?? []).map((item: any) => (
          <div key={item.id} className='rounded-xl border border-[hsl(var(--border))] p-3'>
            {editingId === item.id ? (
              <div className='grid gap-2 md:grid-cols-4'>
                <Input value={editForm.name} onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))} />
                <Input value={editForm.email} onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))} />
                <Input value={editForm.phone} onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))} />
                <div className='flex gap-2'>
                  <Button onClick={() => saveEdit(item.id)}>Save</Button>
                  <Button className='bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]' onClick={() => setEditingId(null)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <div className='flex items-center justify-between gap-2'>
                <div>
                  <p className='font-semibold'>{item.name}</p>
                  <p className='text-sm text-[hsl(var(--muted-foreground))]'>{item.email ?? '-'} • {item.phone ?? '-'}</p>
                </div>
                <div className='flex gap-2'>
                  <Button
                    className='bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]'
                    onClick={() => {
                      setEditingId(item.id);
                      setEditForm({ name: item.name ?? '', email: item.email ?? '', phone: item.phone ?? '' });
                    }}
                  >
                    Edit
                  </Button>
                  <Button className='bg-red-500 text-white' onClick={() => remove(item.id)}>Delete</Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );

  async function createSupplier() {
    if (!token || !activeWorkspace || !form.name.trim()) return;
    setSaving(true);
    try {
      await apiClient.createSupplier(token, activeWorkspace.id, form);
      setForm({ name: '', email: '', phone: '' });
      await query.refetch();
    } finally {
      setSaving(false);
    }
  }

  async function saveEdit(id: number) {
    if (!token || !activeWorkspace) return;
    await apiClient.updateSupplier(token, activeWorkspace.id, id, editForm);
    setEditingId(null);
    await query.refetch();
  }

  async function remove(id: number) {
    if (!token || !activeWorkspace) return;
    await apiClient.deleteSupplier(token, activeWorkspace.id, id);
    await query.refetch();
  }
}
