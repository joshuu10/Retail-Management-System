import { create } from 'zustand';

type Workspace = { id: number; name: string; business_type: string };

interface MobileState {
  workspace: Workspace | null;
  workspaces: Workspace[];
  offline: boolean;
  setWorkspace: (workspace: Workspace | null) => void;
  setWorkspaces: (workspaces: Workspace[]) => void;
  setOffline: (offline: boolean) => void;
}

export const useMobileStore = create<MobileState>((set) => ({
  workspace: null,
  workspaces: [],
  offline: false,
  setWorkspace: (workspace) => set({ workspace }),
  setWorkspaces: (workspaces) => set({ workspaces, workspace: workspaces[0] ?? null }),
  setOffline: (offline) => set({ offline }),
}));


