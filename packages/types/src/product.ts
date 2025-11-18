export interface ProductDto {
  id: string;
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  categoryId: string;
  taxCategoryId: string;
  basePrice: number;
  sellingPrice: number;
  alcoholContent?: number;
  volume?: number;
  unit?: string;
  minStockLevel: number;
  maxStockLevel: number;
  reorderPoint: number;
  isActive: boolean;
  ageRestricted: boolean;
  minAge?: number;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductDto {
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  categoryId: string;
  taxCategoryId: string;
  basePrice: number;
  sellingPrice: number;
  alcoholContent?: number;
  volume?: number;
  unit?: string;
  minStockLevel?: number;
  maxStockLevel?: number;
  reorderPoint?: number;
  ageRestricted?: boolean;
  minAge?: number;
  imageUrl?: string;
}

export interface UpdateProductDto {
  name?: string;
  description?: string;
  categoryId?: string;
  taxCategoryId?: string;
  basePrice?: number;
  sellingPrice?: number;
  alcoholContent?: number;
  volume?: number;
  unit?: string;
  minStockLevel?: number;
  maxStockLevel?: number;
  reorderPoint?: number;
  isActive?: boolean;
  ageRestricted?: boolean;
  minAge?: number;
  imageUrl?: string;
}

export interface CategoryDto {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaxCategoryDto {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaxRateDto {
  id: string;
  taxCategoryId: string;
  name: string;
  rate: number;
  isExcise: boolean;
  isActive: boolean;
  effectiveFrom: Date;
  effectiveTo?: Date;
  createdAt: Date;
  updatedAt: Date;
}
