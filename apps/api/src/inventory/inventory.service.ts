import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MovementType, StockAdjustmentDto } from '@pos-wines/types';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async getStockLevel(productId: string, storeId: string) {
    const batches = await this.prisma.stockBatch.findMany({
      where: {
        productId,
        storeId,
        quantity: { gt: 0 },
      },
    });

    const totalQuantity = batches.reduce((sum, batch) => sum + batch.quantity, 0);

    return {
      productId,
      storeId,
      totalQuantity,
      availableQuantity: totalQuantity,
      reservedQuantity: 0,
      batches,
    };
  }

  async adjustStock(adjustmentDto: StockAdjustmentDto, userId: string) {
    const currentStock = await this.getStockLevel(
      adjustmentDto.productId,
      adjustmentDto.storeId,
    );

    return this.prisma.$transaction(async (tx) => {
      // Create inventory movement
      await tx.inventoryMovement.create({
        data: {
          productId: adjustmentDto.productId,
          storeId: adjustmentDto.storeId,
          batchId: adjustmentDto.batchId,
          type: adjustmentDto.type,
          quantity: adjustmentDto.quantity,
          beforeQuantity: currentStock.totalQuantity,
          afterQuantity: currentStock.totalQuantity + adjustmentDto.quantity,
          notes: adjustmentDto.notes,
          userId,
        },
      });

      // Update batch quantity if specified
      if (adjustmentDto.batchId) {
        await tx.stockBatch.update({
          where: { id: adjustmentDto.batchId },
          data: {
            quantity: { increment: adjustmentDto.quantity },
          },
        });
      }

      // Log audit
      await tx.auditLog.create({
        data: {
          userId,
          action: 'ADJUST_INVENTORY',
          entity: 'Inventory',
          entityId: adjustmentDto.productId,
          changes: JSON.stringify(adjustmentDto),
        },
      });
    });
  }

  async deductStock(
    productId: string,
    storeId: string,
    quantity: number,
    referenceId: string,
    referenceType: string,
    userId: string,
    tx?: any,
  ) {
    const prisma = tx || this.prisma;

    // Get available batches (FIFO)
    const batches = await prisma.stockBatch.findMany({
      where: {
        productId,
        storeId,
        quantity: { gt: 0 },
      },
      orderBy: { receivedDate: 'asc' },
    });

    const totalAvailable = batches.reduce((sum, batch) => sum + batch.quantity, 0);

    if (totalAvailable < quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    let remainingQty = quantity;
    for (const batch of batches) {
      if (remainingQty <= 0) break;

      const deductQty = Math.min(batch.quantity, remainingQty);

      await prisma.stockBatch.update({
        where: { id: batch.id },
        data: { quantity: { decrement: deductQty } },
      });

      await prisma.inventoryMovement.create({
        data: {
          productId,
          batchId: batch.id,
          storeId,
          type: MovementType.SALE,
          quantity: -deductQty,
          beforeQuantity: batch.quantity,
          afterQuantity: batch.quantity - deductQty,
          referenceId,
          referenceType,
          userId,
        },
      });

      remainingQty -= deductQty;
    }
  }

  async addStock(
    productId: string,
    storeId: string,
    quantity: number,
    referenceId: string,
    referenceType: string,
    userId: string,
    tx?: any,
  ) {
    const prisma = tx || this.prisma;

    // Get most recent batch
    const batch = await prisma.stockBatch.findFirst({
      where: { productId, storeId },
      orderBy: { receivedDate: 'desc' },
    });

    if (batch) {
      await prisma.stockBatch.update({
        where: { id: batch.id },
        data: { quantity: { increment: quantity } },
      });

      await prisma.inventoryMovement.create({
        data: {
          productId,
          batchId: batch.id,
          storeId,
          type: MovementType.RETURN,
          quantity,
          beforeQuantity: batch.quantity,
          afterQuantity: batch.quantity + quantity,
          referenceId,
          referenceType,
          userId,
        },
      });
    }
  }

  async getLowStockAlerts(storeId?: string) {
    const products = await this.prisma.product.findMany({
      where: storeId ? { stockBatches: { some: { storeId } } } : {},
      include: {
        stockBatches: storeId ? { where: { storeId } } : true,
      },
    });

    const alerts = [];
    for (const product of products) {
      const totalStock = product.stockBatches.reduce((sum, b) => sum + b.quantity, 0);
      if (totalStock <= product.reorderPoint) {
        alerts.push({
          productId: product.id,
          productName: product.name,
          storeId: storeId || 'all',
          storeName: 'Store',
          currentStock: totalStock,
          reorderPoint: product.reorderPoint,
          minStockLevel: product.minStockLevel,
        });
      }
    }

    return alerts;
  }
}
