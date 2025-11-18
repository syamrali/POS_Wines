import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { StockAdjustmentDto, UserRole } from '@pos-wines/types';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('inventory')
@Controller('inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('stock/:productId/:storeId')
  @ApiOperation({ summary: 'Get stock level' })
  getStockLevel(@Param('productId') productId: string, @Param('storeId') storeId: string) {
    return this.inventoryService.getStockLevel(productId, storeId);
  }

  @Post('adjust')
  @Roles(UserRole.INVENTORY_MANAGER, UserRole.MANAGER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Adjust stock' })
  adjustStock(@Body() adjustmentDto: StockAdjustmentDto, @CurrentUser() user: any) {
    return this.inventoryService.adjustStock(adjustmentDto, user.userId);
  }

  @Get('alerts')
  @ApiOperation({ summary: 'Get low stock alerts' })
  getLowStockAlerts(@Query('storeId') storeId?: string) {
    return this.inventoryService.getLowStockAlerts(storeId);
  }
}
