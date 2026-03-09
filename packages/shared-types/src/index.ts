export type BusinessType = 'shop' | 'supermarket' | 'pharmacy';

export interface WorkspaceSummary {
  id: number;
  name: string;
  slug: string;
  business_type: BusinessType;
  currency: string;
  timezone: string;
  locale: string;
}

export interface DashboardSummary {
  today_sales_total: number;
  today_transactions: number;
  products_count: number;
  low_stock_count: number;
  alerts_count: number;
}

