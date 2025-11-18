# POS Wines - Liquor Store Management System

Complete monorepo implementation with POS, Inventory, Purchasing, Accounts, Taxes, Reporting, and Multi-store support.

## Tech Stack

### Backend (NestJS)
- **Framework**: NestJS + TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Auth**: JWT with RBAC
- **API Docs**: Swagger/OpenAPI

### Frontend (Next.js)
- **Framework**: Next.js 14 (App Router) + React + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **State**: Zustand + React Query
- **HTTP Client**: Axios

### Shared
- **Monorepo**: Turborepo
- **Types**: Shared TypeScript interfaces
- **Config**: Shared ESLint/Prettier/TSConfig

## Project Structure

```
POS_Wines/
├── apps/
│   ├── api/                    # NestJS backend
│   │   ├── src/
│   │   │   ├── auth/          # Authentication & Authorization
│   │   │   ├── users/         # User management
│   │   │   ├── products/      # Product catalog
│   │   │   ├── inventory/     # Stock management
│   │   │   ├── sales/         # POS & Sales
│   │   │   ├── purchasing/    # Purchase orders
│   │   │   ├── accounts/      # Customers & Suppliers
│   │   │   └── reporting/     # Reports & Analytics
│   │   └── prisma/
│   │       ├── schema.prisma  # Database schema
│   │       └── seed.ts        # Seed data
│   └── web/                   # Next.js frontend
│       └── src/
│           ├── app/           # App router pages
│           ├── components/    # React components
│           ├── stores/        # Zustand stores
│           └── lib/           # Utilities
├── packages/
│   ├── types/                 # Shared TypeScript types
│   └── config/                # Shared configs
└── docker-compose.yml
```

## Features Implemented

### ✅ Core Features

1. **POS & Sales**
   - Product search (barcode/name/SKU)
   - Shopping cart with quantity management
   - Multiple payment methods (Cash, Card, UPI, Wallet)
   - Tax calculation (standard + excise)
   - Age verification for alcohol
   - Sale voiding (Manager+)
   - Audit logging

2. **Inventory Management**
   - Real-time stock tracking
   - Batch management with expiry dates
   - FIFO stock deduction
   - Stock adjustments
   - Low stock alerts
   - Multi-store inventory

3. **Authentication & Authorization**
   - JWT-based authentication
   - Role-Based Access Control (RBAC)
   - Roles: Admin, Manager, Cashier, Inventory Manager, Accountant
   - Protected API endpoints

4. **Reporting & Dashboard**
   - Real-time KPIs
   - Today's sales metrics
   - Low stock alerts
   - Pending purchase orders
   - Customer count

5. **Database Schema**
   - Users, Stores, Products, Categories
   - Inventory (StockBatch, InventoryMovement)
   - Sales (Sale, SaleItem, Payment)
   - Purchasing (PurchaseOrder, Supplier)
   - Accounts (Customer, LedgerEntry, WalletTransaction)
   - Audit logs and notifications

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd POS_Wines
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start Docker services (PostgreSQL & Redis)**
   ```bash
   docker-compose up -d
   ```

4. **Setup Backend**
   ```bash
   # Copy environment file
   cp apps/api/.env.example apps/api/.env
   
   # Generate Prisma client
   npm run db:generate
   
   # Run migrations
   npm run db:migrate
   
   # Seed database
   npm run db:seed
   ```

5. **Setup Frontend**
   ```bash
   # Copy environment file
   cp apps/web/.env.local.example apps/web/.env.local
   ```

6. **Start development servers**
   ```bash
   npm run dev
   ```

   - **Backend**: http://localhost:3001
   - **API Docs**: http://localhost:3001/api/docs
   - **Frontend**: http://localhost:3000

### Default Credentials

After seeding:

- **Admin**
  - Email: `admin@poswines.com`
  - Password: `admin123`

- **Cashier**
  - Email: `cashier@poswines.com`
  - Password: `cashier123`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token

### Products
- `GET /api/products` - List products (search, filter)
- `GET /api/products/:id` - Get product
- `GET /api/products/barcode/:barcode` - Find by barcode
- `POST /api/products` - Create product (Admin/Manager)
- `PATCH /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Sales
- `POST /api/sales` - Create sale (Cashier+)
- `GET /api/sales` - List sales
- `GET /api/sales/:id` - Get sale details
- `PATCH /api/sales/:id/void` - Void sale (Manager+)

### Inventory
- `GET /api/inventory/stock/:productId/:storeId` - Get stock level
- `POST /api/inventory/adjust` - Adjust stock (Inventory Manager+)
- `GET /api/inventory/alerts` - Low stock alerts

### Reporting
- `GET /api/reporting/dashboard` - Dashboard KPIs

## Database Schema Highlights

### Key Models

- **User**: Authentication, roles, store assignment
- **Store**: Multi-location support
- **Product**: SKU, barcode, pricing, tax category, age restrictions
- **StockBatch**: FIFO inventory with expiry tracking
- **Sale**: Complete transaction with items, payments, tax
- **PurchaseOrder**: Supplier orders with receiving workflow
- **Customer**: Loyalty, wallet, store credit
- **AuditLog**: Complete audit trail

## Development Workflow

### Sample Flow: Create Sale → Deduct Inventory → Log Audit

1. User scans/searches product
2. Add to cart with quantity
3. Select payment method
4. Submit sale:
   - Calculate taxes (standard + excise)
   - Verify sufficient stock (FIFO batches)
   - Create Sale record
   - Create SaleItems
   - Create Payment record(s)
   - Deduct from StockBatch (oldest first)
   - Log InventoryMovement
   - Create AuditLog entry
   - Update customer totals (if applicable)

All operations wrapped in database transaction for consistency.

## Scripts

```bash
# Development
npm run dev              # Start all apps in dev mode
npm run build            # Build all apps
npm run lint             # Lint all apps

# Database
npm run db:generate      # Generate Prisma client
npm run db:migrate       # Run migrations
npm run db:seed          # Seed database

# Individual apps
cd apps/api && npm run dev        # Backend only
cd apps/web && npm run dev        # Frontend only
```

## Tech Decisions

- **Monorepo**: Turborepo for code sharing and coordinated development
- **Prisma**: Type-safe ORM with excellent DX
- **JWT**: Stateless auth with refresh tokens
- **Zustand**: Lightweight state management
- **React Query**: Server state caching and synchronization
- **shadcn/ui**: Accessible, customizable components
- **FIFO**: Inventory deduction from oldest batches first
- **Audit Logs**: Complete traceability for compliance

## Future Enhancements

- Purchase order receiving workflow
- Customer loyalty programs
- Advanced reporting (sales, inventory, P&L, tax)
- Store transfers
- Returns processing
- Barcode scanner integration
- Receipt printing
- Email notifications
- Multi-currency support
- Advanced tax calculations

## License

MIT

## Support

For issues or questions, please create an issue in the repository.
