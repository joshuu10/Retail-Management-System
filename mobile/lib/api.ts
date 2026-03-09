import * as SecureStore from 'expo-secure-store';

const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000/api/v1';

export async function apiRequest<T>(path: string, options: RequestInit = {}, workspaceId?: number): Promise<T> {
  const token = await SecureStore.getItemAsync('auth_token');
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(workspaceId ? { 'X-Workspace-Id': String(workspaceId) } : {}),
      ...(options.headers ?? {}),
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.message ?? 'Request failed');
  return payload.data as T;
}

export const mobileApi = {
  login: (email: string, password: string) => apiRequest<{ token: string; user: { id: number; name: string } }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password, device_name: 'android' }) }),
  workspaces: () => apiRequest<Array<{ id: number; name: string; business_type: string }>>('/workspaces'),
  dashboard: (workspaceId: number) => apiRequest('/dashboard', {}, workspaceId),
  products: (workspaceId: number) => apiRequest<any>('/products', {}, workspaceId),
  notifications: (workspaceId: number) => apiRequest<any>('/notifications', {}, workspaceId),
  markNotificationRead: (workspaceId: number, notificationId: number) => apiRequest(`/notifications/${notificationId}/read`, { method: 'PATCH' }, workspaceId),
  reports: (workspaceId: number) => apiRequest<any>('/reports/sales-trend', {}, workspaceId),
  createSupplier: (workspaceId: number, payload: Record<string, unknown>) =>
    apiRequest('/suppliers', { method: 'POST', body: JSON.stringify(payload) }, workspaceId),
  createPurchase: (workspaceId: number, payload: Record<string, unknown>) =>
    apiRequest('/purchases', { method: 'POST', body: JSON.stringify(payload) }, workspaceId),
  createEmployee: (workspaceId: number, payload: Record<string, unknown>) =>
    apiRequest('/personnel/employees', { method: 'POST', body: JSON.stringify(payload) }, workspaceId),
};


