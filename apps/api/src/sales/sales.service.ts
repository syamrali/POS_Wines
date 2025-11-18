import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InventoryService } from '../inventory/inventory.service';
import { CreateSaleDto, SaleDto, VoidSaleDto, TransactionStatus } from '@pos-wines/types';

@Injectable()
export class SalesService {
  constructor(
    private prisma: PrismaService,
    private inventoryService: InventoryService,
  ) {}

  async create(createSaleDto: CreateSaleDto, userId: string): Promise<SaleDto> {
    // Calculate totals
    let subtotal = 0;
    let taxAmount = 0;

    for (const item of createSaleDto.items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
        include: { taxCategory: { include: { taxRates: { where: { isActive: true } } } } },
      });

      if (!product) {
        throw new BadRequestException(`Product ${item.productId} not found`);
      }

      const itemSubtotal = item.unitPrice * item.quantity - (item.discountAmount || 0);
      subtotal += itemSubtotal;

      // Calculate tax
      const taxRate = product.taxCategory.taxRates[0];
      if (taxRate) {
        taxAmount += itemSubtotal * (taxRate.rate / 100);
      }
    }

    const totalAmount = subtotal + taxAmount - (createSaleDto.discountAmount || 0);

    // Verify payments match total
    const totalPaid = createSaleDto.payments.reduce((sum, p) => sum + p.amount, 0);
    if (Math.abs(totalPaid - totalAmount) > 0.01) {
      throw new BadRequestException('Payment amount does not match total');
    }

    // Generate sale number
    const saleNumber = `SALE-${Date.now()}`;

    // Create sale with transaction
    const sale = await this.prisma.$transaction(async (tx) => {
      const newSale = await tx.sale.create({
        data: {
          saleNumber,
          storeId: createSaleDto.storeId,
          customerId: createSaleDto.customerId,
          cashierId: userId,
          subtotal,
          taxAmount,
          discountAmount: createSaleDto.discountAmount || 0,
          totalAmount,
          status: TransactionStatus.COMPLETED,
          notes: createSaleDto.notes,
          ageVerified: createSaleDto.ageVerified,
          ageVerificationMethod: createSaleDto.ageVerificationMethod,
          items: {
            create: createSaleDto.items.map((item) => ({
              productId: item.productId,
              productName: '',
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              discountAmount: item.discountAmount || 0,
              taxAmount: 0,
              totalAmount: item.unitPrice * item.quantity - (item.discountAmount || 0),
            })),
          },
          payments: {
            create: createSaleDto.payments.map((payment) => ({
              method: payment.method,
              amount: payment.amount,
              reference: payment.reference,
              status: TransactionStatus.COMPLETED,
            })),
          },
        },
        include: {
          items: true,
          payments: true,
        },
      });

      // Deduct inventory for each item
      for (const item of createSaleDto.items) {
        await this.inventoryService.deductStock(
          item.productId,
          createSaleDto.storeId,
          item.quantity,
          newSale.id,
          'Sale',
          userId,
          tx,
        );
      }

      // Log audit
      await tx.auditLog.create({
        data: {
          userId,
          action: 'CREATE_SALE',
          entity: 'Sale',
          entityId: newSale.id,
          changes: JSON.stringify(createSaleDto),
        },
      });

      return newSale;
    });

    return sale as any;
  }

  async findAll(params?: { storeId?: string; startDate?: Date; endDate?: Date }) {
    const where: any = {};

    if (params?.storeId) {
      where.storeId = params.storeId;
    }

    if (params?.startDate || params?.endDate) {
      where.createdAt = {};
      if (params.startDate) where.createdAt.gte = params.startDate;
      if (params.endDate) where.createdAt.lte = params.endDate;
    }

    return this.prisma.sale.findMany({
      where,
      include: {
        items: true,
        payments: true,
        customer: true,
        cashier: { select: { firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<SaleDto> {
    const sale = await this.prisma.sale.findUnique({
      where: { id },
      include: {
        items: true,
        payments: true,
        customer: true,
        cashier: { select: { firstName: true, lastName: true } },
      },
    });

    if (!sale) {
      throw new NotFoundException('Sale not found');
    }

    return sale as any;
  }

  async voidSale(id: string, voidSaleDto: VoidSaleDto, userId: string): Promise<SaleDto> {
    const sale = await this.findOne(id);

    if (sale.status === TransactionStatus.VOIDED) {
      throw new BadRequestException('Sale is already voided');
    }

    const updatedSale = await this.prisma.$transaction(async (tx) => {
      // Restore inventory
      for (const item of sale.items) {
        await this.inventoryService.addStock(
          item.productId,
          sale.storeId,
          item.quantity,
          sale.id,
          'SaleVoid',
          userId,
          tx,
        );
      }

      // Void sale
      const voided = await tx.sale.update({
        where: { id },
        data: {
          status: TransactionStatus.VOIDED,
          voidedAt: new Date(),
          voidedBy: userId,
          voidReason: voidSaleDto.reason,
        },
        include: {
          items: true,
          payments: true,
        },
      });

      // Log audit
      await tx.auditLog.create({
        data: {
          userId,
          action: 'VOID_SALE',
          entity: 'Sale',
          entityId: id,
          changes: JSON.stringify(voidSaleDto),
        },
      });

      return voided;
    });

    return updatedSale as any;
  }
}
