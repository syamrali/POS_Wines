export interface CustomerDto {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: Date;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  walletBalance: number;
  storeCreditBalance: number;
  loyaltyPoints: number;
  totalPurchases: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCustomerDto {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: Date;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

export interface UpdateCustomerDto {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  dateOfBirth?: Date;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  isActive?: boolean;
}

export interface WalletTransactionDto {
  id: string;
  customerId: string;
  type: 'CREDIT' | 'DEBIT';
  amount: number;
  balance: number;
  referenceId?: string;
  referenceType?: string;
  description?: string;
  createdAt: Date;
}

export interface AddWalletCreditDto {
  customerId: string;
  amount: number;
  description?: string;
  paymentMethod: string;
  reference?: string;
}

export enum LedgerEntryType {
  SALE = 'SALE',
  PURCHASE = 'PURCHASE',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  PAYMENT_MADE = 'PAYMENT_MADE',
  EXPENSE = 'EXPENSE',
  ADJUSTMENT = 'ADJUSTMENT',
}

export interface LedgerEntryDto {
  id: string;
  type: LedgerEntryType;
  date: Date;
  accountType: 'CUSTOMER' | 'SUPPLIER' | 'GENERAL';
  accountId?: string;
  debit: number;
  credit: number;
  balance: number;
  referenceId?: string;
  referenceType?: string;
  description?: string;
  createdAt: Date;
}
