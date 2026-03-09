'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { apiClient, Workspace } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

export function WorkspaceSwitcher() {
  const { token, workspaces, activeWorkspace, setActiveWorkspace } = useAuthStore();
  const [open, setOpen] = useState(false);

  async function onSwitch(workspace: Workspace) {
    if (!token) return;
    await apiClient.switchWorkspace(token, workspace.id);
    setActiveWorkspace(workspace);
    setOpen(false);
  }

  return (
    <div className='relative'>
      <button onClick={() => setOpen((v) => !v)} className='flex w-full items-center justify-between rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-2 text-left'>
        <div>
          <p className='text-sm font-semibold'>{activeWorkspace?.name ?? 'Select workspace'}</p>
          {activeWorkspace && <Badge className='mt-1'>{activeWorkspace.business_type}</Badge>}
        </div>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className='surface absolute z-20 mt-2 w-full rounded-xl p-2'>
          {workspaces.map((workspace) => (
            <Button key={workspace.id} className='mb-1 w-full justify-start bg-transparent text-left text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]' onClick={() => onSwitch(workspace)}>
              {workspace.name}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}


