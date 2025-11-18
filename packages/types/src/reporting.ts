export interface DashboardKPIs {
  todaySales: number;
  todayTransactions: number;
  avgTransactionValue: number;
  lowStockItems: number;
  pendingPurchaseOrders: number;
  totalCustomers: number;
  totalRevenue: number;
  totalProfit: number;
}

export interface SalesReportParams {
  storeId?: string;
  startDate: Date;
  endDate: Date;
  groupBy?: 'day' | 'week' | 'month';
  categoryId?: string;
  productId?: string;
}

export interface SalesReportData {
  period: string;
  sales: number;
  transactions: number;
  avgTransactionValue: number;
  totalItems: number;
  discounts: number;
  taxes: number;
  profit: number;
}

export interface InventoryReportParams {
  storeId?: string;
  categoryId?: string;
  includeExpired?: boolean;
  includeExpiring?: boolean;
  daysToExpiry?: number;
}

export interface InventoryReportData {
  productId: string;
  productName: string;
  sku: string;
  category: string;
  currentStock: number;
  stockValue: number;
  reorderPoint: number;
  needsReorder: boolean;
  expiringBatches: {
    batchId: string;
    quantity: number;
    expiryDate: Date;
  }[];
}

export interface TaxReportParams {
  storeId?: string;
  startDate: Date;
  endDate: Date;
}

export interface TaxReportData {
  taxCategory: string;
  taxRate: number;
  taxableAmount: number;
  taxAmount: number;
  exciseTax?: number;
  totalTax: number;
}

export interface ProfitLossReportParams {
  storeId?: string;
  startDate: Date;
  endDate: Date;
}

export interface ProfitLossReportData {
  revenue: number;
  costOfGoodsSold: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
  profitMargin: number;
}

export interface TopProductsParams {
  storeId?: string;
  startDate: Date;
  endDate: Date;
  limit?: number;
}

export interface TopProductData {
  productId: string;
  productName: string;
  quantitySold: number;
  revenue: number;
  profit: number;
}
