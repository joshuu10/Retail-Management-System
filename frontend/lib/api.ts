export type BusinessType = 'shop' | 'supermarket' | 'pharmacy';

export interface Workspace {
  id: number;
  name: string;
  slug: string;
  business_type: BusinessType;
  currency: string;
}

export interface DashboardPayload {
  today_sales_total: number;
  today_transactions: number;
  products_count: number;
  low_stock_count: number;
  alerts_count: number;
  recent_sales: Array<{ id: number; sale_number: string; grand_total: number; completed_at: string | null; status: string }>;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1';

async function parseJsonBody(response: Response): Promise<any> {
  const raw = await response.text();
  const sanitized = raw.replace(/^\uFEFF+/, '').trim();

  if (!sanitized) {
    return {};
  }

  try {
    return JSON.parse(sanitized);
  } catch {
    return { message: sanitized };
  }
}

async function request<T>(path: string, token?: string, workspaceId?: number, init?: RequestInit): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(workspaceId ? { 'X-Workspace-Id': String(workspaceId) } : {}),
    ...init?.headers,
  };

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, headers, cache: 'no-store' });
  } catch {
    throw new Error('Cannot reach API server at http://localhost:8000. Start backend with: cd backend && php artisan serve');
  }

  if (!response.ok) {
    const payload = await parseJsonBody(response);
    throw new Error(payload?.message ?? 'Request failed');
  }
  const payload = await parseJsonBody(response);
  return payload.data as T;
}

export const apiClient = {
  login: (email: string, password: string) => request<{ token: string; user: { id: number; name: string } }>('/auth/login', undefined, undefined, { method: 'POST', body: JSON.stringify({ email, password, device_name: 'web' }) }),
  workspaces: (token: string) => request<Workspace[]>('/workspaces', token),
  switchWorkspace: (token: string, workspaceId: number) => request<Workspace>(`/workspaces/${workspaceId}/switch`, token, undefined, { method: 'POST' }),
  dashboard: (token: string, workspaceId: number) => request<DashboardPayload>('/dashboard', token, workspaceId),
  products: (token: string, workspaceId: number) => fetch(`${API_BASE}/products`, { headers: { Authorization: `Bearer ${token}`, 'X-Workspace-Id': String(workspaceId) }, cache: 'no-store' }).then((r) => r.json()),
  notifications: (token: string, workspaceId: number) => request('/notifications', token, workspaceId),
  auditLogs: (token: string, workspaceId: number) => request('/audit-logs', token, workspaceId),
  reportTrend: (token: string, workspaceId: number) => request<{ from: string; to: string; trend: Array<{ day: string; transactions: number; revenue: number }> }>('/reports/sales-trend', token, workspaceId),
  suppliers: (token: string, workspaceId: number) => request('/suppliers', token, workspaceId),
  purchases: (token: string, workspaceId: number) => request('/purchases', token, workspaceId),
  employees: (token: string, workspaceId: number) => request('/personnel/employees', token, workspaceId),
  shifts: (token: string, workspaceId: number) => request('/personnel/shifts', token, workspaceId),
  attendance: (token: string, workspaceId: number) => request('/personnel/attendances', token, workspaceId),
  createSupplier: (token: string, workspaceId: number, payload: Record<string, unknown>) =>
    request('/suppliers', token, workspaceId, { method: 'POST', body: JSON.stringify(payload) }),
  updateSupplier: (token: string, workspaceId: number, supplierId: number, payload: Record<string, unknown>) =>
    request(`/suppliers/${supplierId}`, token, workspaceId, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSupplier: (token: string, workspaceId: number, supplierId: number) =>
    request(`/suppliers/${supplierId}`, token, workspaceId, { method: 'DELETE' }),
  createPurchase: (token: string, workspaceId: number, payload: Record<string, unknown>) =>
    request('/purchases', token, workspaceId, { method: 'POST', body: JSON.stringify(payload) }),
  updatePurchase: (token: string, workspaceId: number, purchaseId: number, payload: Record<string, unknown>) =>
    request(`/purchases/${purchaseId}`, token, workspaceId, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePurchase: (token: string, workspaceId: number, purchaseId: number) =>
    request(`/purchases/${purchaseId}`, token, workspaceId, { method: 'DELETE' }),
  createEmployee: (token: string, workspaceId: number, payload: Record<string, unknown>) =>
    request('/personnel/employees', token, workspaceId, { method: 'POST', body: JSON.stringify(payload) }),
  updateEmployee: (token: string, workspaceId: number, employeeId: number, payload: Record<string, unknown>) =>
    request(`/personnel/employees/${employeeId}`, token, workspaceId, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteEmployee: (token: string, workspaceId: number, employeeId: number) =>
    request(`/personnel/employees/${employeeId}`, token, workspaceId, { method: 'DELETE' }),
  createShift: (token: string, workspaceId: number, payload: Record<string, unknown>) =>
    request('/personnel/shifts', token, workspaceId, { method: 'POST', body: JSON.stringify(payload) }),
  updateShift: (token: string, workspaceId: number, shiftId: number, payload: Record<string, unknown>) =>
    request(`/personnel/shifts/${shiftId}`, token, workspaceId, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteShift: (token: string, workspaceId: number, shiftId: number) =>
    request(`/personnel/shifts/${shiftId}`, token, workspaceId, { method: 'DELETE' }),
  createAttendance: (token: string, workspaceId: number, payload: Record<string, unknown>) =>
    request('/personnel/attendances', token, workspaceId, { method: 'POST', body: JSON.stringify(payload) }),
  updateAttendance: (token: string, workspaceId: number, attendanceId: number, payload: Record<string, unknown>) =>
    request(`/personnel/attendances/${attendanceId}`, token, workspaceId, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAttendance: (token: string, workspaceId: number, attendanceId: number) =>
    request(`/personnel/attendances/${attendanceId}`, token, workspaceId, { method: 'DELETE' }),
  exportSalesTrendCsvUrl: (workspaceId: number) => `${API_BASE}/reports/sales-trend/export/csv?workspace_id=${workspaceId}`,
  exportSalesTrendPdfUrl: (workspaceId: number) => `${API_BASE}/reports/sales-trend/export/pdf?workspace_id=${workspaceId}`,
};


