import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DashboardKPIs, TransactionStatus } from '@pos-wines/types';

@Injectable()
export class ReportingService {
  constructor(private prisma: PrismaService) {}

  async getDashboardKPIs(storeId?: string): Promise<DashboardKPIs> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const where: any = {
      createdAt: { gte: today },
      status: TransactionStatus.COMPLETED,
    };

    if (storeId) {
      where.storeId = storeId;
    }

    // Today's sales
    const todaySales = await this.prisma.sale.aggregate({
      where,
      _sum: { totalAmount: true },
      _count: true,
    });

    // Low stock items
    const products = await this.prisma.product.findMany({
      include: { stockBatches: storeId ? { where: { storeId } } : true },
    });

    let lowStockCount = 0;
    for (const product of products) {
      const totalStock = product.stockBatches.reduce((sum, b) => sum + b.quantity, 0);
      if (totalStock <= product.reorderPoint) {
        lowStockCount++;
      }
    }

    // Pending purchase orders
    const pendingPOs = await this.prisma.purchaseOrder.count({
      where: {
        status: { in: ['DRAFT', 'SUBMITTED', 'APPROVED', 'ORDERED'] },
        ...(storeId && { storeId }),
      },
    });

    // Total customers
    const totalCustomers = await this.prisma.customer.count({
      where: { isActive: true },
    });

    return {
      todaySales: todaySales._sum.totalAmount || 0,
      todayTransactions: todaySales._count,
      avgTransactionValue:
        todaySales._count > 0 ? (todaySales._sum.totalAmount || 0) / todaySales._count : 0,
      lowStockItems: lowStockCount,
      pendingPurchaseOrders: pendingPOs,
      totalCustomers,
      totalRevenue: todaySales._sum.totalAmount || 0,
      totalProfit: 0,
    };
  }
}
