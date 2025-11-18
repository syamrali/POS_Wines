import { PaymentMethod, TransactionStatus } from './common';

export interface SaleDto {
  id: string;
  saleNumber: string;
  storeId: string;
  customerId?: string;
  cashierId: string;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  status: TransactionStatus;
  notes?: string;
  voidedAt?: Date;
  voidedBy?: string;
  voidReason?: string;
  ageVerified: boolean;
  ageVerificationMethod?: string;
  createdAt: Date;
  updatedAt: Date;
  items: SaleItemDto[];
  payments: PaymentDto[];
}

export interface SaleItemDto {
  id: string;
  saleId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  batchId?: string;
}

export interface PaymentDto {
  id: string;
  saleId: string;
  method: PaymentMethod;
  amount: number;
  reference?: string;
  status: TransactionStatus;
  createdAt: Date;
}

export interface CreateSaleDto {
  storeId: string;
  customerId?: string;
  discountAmount?: number;
  notes?: string;
  ageVerified: boolean;
  ageVerificationMethod?: string;
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
    discountAmount?: number;
  }[];
  payments: {
    method: PaymentMethod;
    amount: number;
    reference?: string;
  }[];
}

export interface VoidSaleDto {
  reason: string;
}

export interface ProcessReturnDto {
  saleId: string;
  items: {
    saleItemId: string;
    quantity: number;
    reason: string;
  }[];
  refundMethod: PaymentMethod;
}
