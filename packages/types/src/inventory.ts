export enum MovementType {
  PURCHASE = 'PURCHASE',
  SALE = 'SALE',
  ADJUSTMENT = 'ADJUSTMENT',
  TRANSFER_IN = 'TRANSFER_IN',
  TRANSFER_OUT = 'TRANSFER_OUT',
  RETURN = 'RETURN',
  DAMAGE = 'DAMAGE',
  EXPIRY = 'EXPIRY',
}

export interface StockBatchDto {
  id: string;
  productId: string;
  storeId: string;
  batchNumber: string;
  quantity: number;
  costPrice: number;
  manufacturingDate?: Date;
  expiryDate?: Date;
  receivedDate: Date;
  supplierId?: string;
  purchaseOrderId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryMovementDto {
  id: string;
  productId: string;
  batchId?: string;
  storeId: string;
  type: MovementType;
  quantity: number;
  beforeQuantity: number;
  afterQuantity: number;
  referenceId?: string;
  referenceType?: string;
  notes?: string;
  userId: string;
  createdAt: Date;
}

export interface StockAdjustmentDto {
  productId: string;
  storeId: string;
  batchId?: string;
  quantity: number;
  type: MovementType;
  notes?: string;
}

export interface StockLevelDto {
  productId: string;
  storeId: string;
  totalQuantity: number;
  availableQuantity: number;
  reservedQuantity: number;
  batches: StockBatchDto[];
}

export interface LowStockAlertDto {
  productId: string;
  productName: string;
  storeId: string;
  storeName: string;
  currentStock: number;
  reorderPoint: number;
  minStockLevel: number;
}

export interface TransferDto {
  id: string;
  fromStoreId: string;
  toStoreId: string;
  status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';
  initiatedBy: string;
  completedBy?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  items: TransferItemDto[];
}

export interface TransferItemDto {
  id: string;
  transferId: string;
  productId: string;
  batchId?: string;
  quantity: number;
  receivedQuantity?: number;
}

export interface CreateTransferDto {
  fromStoreId: string;
  toStoreId: string;
  notes?: string;
  items: {
    productId: string;
    batchId?: string;
    quantity: number;
  }[];
}
