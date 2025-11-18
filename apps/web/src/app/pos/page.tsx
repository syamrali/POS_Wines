'use client'

import { DashboardLayout } from '@/components/layouts/dashboard-layout'
import { POSInterface } from '@/components/pos/pos-interface'

export default function POSPage() {
  return (
    <DashboardLayout>
      <POSInterface />
    </DashboardLayout>
  )
}
