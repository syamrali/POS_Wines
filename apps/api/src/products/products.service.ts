import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, UpdateProductDto, ProductDto } from '@pos-wines/types';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto): Promise<ProductDto> {
    const product = await this.prisma.product.create({
      data: createProductDto,
    });
    return product as ProductDto;
  }

  async findAll(params?: { categoryId?: string; search?: string }): Promise<ProductDto[]> {
    const where: any = { isActive: true };
    
    if (params?.categoryId) {
      where.categoryId = params.categoryId;
    }
    
    if (params?.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { sku: { contains: params.search, mode: 'insensitive' } },
        { barcode: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.product.findMany({ where }) as Promise<ProductDto[]>;
  }

  async findOne(id: string): Promise<ProductDto> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true, taxCategory: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product as any;
  }

  async findByBarcode(barcode: string): Promise<ProductDto> {
    const product = await this.prisma.product.findUnique({
      where: { barcode },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product as ProductDto;
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<ProductDto> {
    const product = await this.prisma.product.update({
      where: { id },
      data: updateProductDto,
    });
    return product as ProductDto;
  }

  async remove(id: string): Promise<void> {
    await this.prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
