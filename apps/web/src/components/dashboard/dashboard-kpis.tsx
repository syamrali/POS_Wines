'use client'

import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { DashboardKPIs as KPIs } from '@pos-wines/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, ShoppingCart, Package, AlertTriangle } from 'lucide-react'

export function DashboardKPIs() {
  const { data: kpis, isLoading } = useQuery<KPIs>({
    queryKey: ['dashboard-kpis'],
    queryFn: async () => {
      const response = await apiClient.get('/reporting/dashboard')
      return response.data
    },
  })

  if (isLoading) {
    return <div>Loading...</div>
  }

  const metrics = [
    {
      title: "Today's Sales",
      value: `$${(kpis?.todaySales || 0).toFixed(2)}`,
      icon: DollarSign,
      color: 'text-green-600',
    },
    {
      title: 'Transactions',
      value: kpis?.todayTransactions || 0,
      icon: ShoppingCart,
      color: 'text-blue-600',
    },
    {
      title: 'Low Stock Items',
      value: kpis?.lowStockItems || 0,
      icon: AlertTriangle,
      color: 'text-orange-600',
    },
    {
      title: 'Pending POs',
      value: kpis?.pendingPurchaseOrders || 0,
      icon: Package,
      color: 'text-purple-600',
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => (
        <Card key={metric.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
            <metric.icon className={`h-4 w-4 ${metric.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metric.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
