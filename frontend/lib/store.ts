import { create } from 'zustand';
import type { Workspace } from './api';

interface AuthState {
  token: string | null;
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  setToken: (token: string | null) => void;
  setWorkspaces: (items: Workspace[]) => void;
  setActiveWorkspace: (workspace: Workspace | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  workspaces: [],
  activeWorkspace: null,
  setToken: (token) => set({ token }),
  setWorkspaces: (items) => set({ workspaces: items, activeWorkspace: items[0] ?? null }),
  setActiveWorkspace: (workspace) => set({ activeWorkspace: workspace }),
}));


