import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest } from '@/lib/api';

const QUEUE_KEY = 'offline_queue_v1';

export interface OfflineAction {
  id: string;
  path: string;
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  workspaceId?: number;
  createdAt: string;
}

export async function getQueue(): Promise<OfflineAction[]> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as OfflineAction[];
  } catch {
    return [];
  }
}

export async function enqueueAction(action: Omit<OfflineAction, 'id' | 'createdAt'>): Promise<void> {
  const queue = await getQueue();
  queue.push({
    id: `${Date.now()}-${Math.random()}`,
    createdAt: new Date().toISOString(),
    ...action,
  });
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function flushQueue(): Promise<{ processed: number; remaining: number }> {
  const queue = await getQueue();
  if (queue.length === 0) return { processed: 0, remaining: 0 };

  const failed: OfflineAction[] = [];
  let processed = 0;

  for (const item of queue) {
    try {
      await apiRequest(item.path, {
        method: item.method,
        body: item.body ? JSON.stringify(item.body) : undefined,
      }, item.workspaceId);
      processed += 1;
    } catch {
      failed.push(item);
    }
  }

  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(failed));
  return { processed, remaining: failed.length };
}

export async function queueSize(): Promise<number> {
  const queue = await getQueue();
  return queue.length;
}
