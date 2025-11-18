'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { useCartStore } from '@/stores/cart-store'
import { useAuthStore } from '@/stores/auth-store'
import { ProductDto, PaymentMethod } from '@pos-wines/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Search, Trash2, Plus, Minus } from 'lucide-react'

export function POSInterface() {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const { items, addItem, removeItem, updateQuantity, clear, getSubtotal, getTaxAmount, getTotal } = useCartStore()
  const [search, setSearch] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH)

  const { data: products } = useQuery<ProductDto[]>({
    queryKey: ['products', search],
    queryFn: async () => {
      const response = await apiClient.get(`/products?search=${search}`)
      return response.data
    },
  })

  const createSaleMutation = useMutation({
    mutationFn: async () => {
      const total = getTotal()
      return apiClient.post('/sales', {
        storeId: user?.storeId,
        ageVerified: true,
        ageVerificationMethod: 'ID',
        items: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountAmount: item.discountAmount,
        })),
        payments: [{
          method: paymentMethod,
          amount: total,
        }],
      })
    },
    onSuccess: () => {
      clear()
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] })
      alert('Sale completed successfully!')
    },
  })

  const handleAddToCart = (product: ProductDto) => {
    addItem({
      productId: product.id,
      productName: product.name,
      quantity: 1,
      unitPrice: product.sellingPrice,
      discountAmount: 0,
      totalAmount: product.sellingPrice,
    })
  }

  return (
    <div className="grid grid-cols-3 gap-6 h-[calc(100vh-100px)]">
      {/* Products Panel */}
      <div className="col-span-2 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search products by name, SKU, or barcode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="grid grid-cols-3 gap-4 overflow-y-auto h-[calc(100%-60px)]">
          {products?.map((product) => (
            <Card
              key={product.id}
              className="p-4 cursor-pointer hover:shadow-lg transition"
              onClick={() => handleAddToCart(product)}
            >
              <h3 className="font-semibold">{product.name}</h3>
              <p className="text-sm text-gray-500">{product.sku}</p>
              <p className="text-lg font-bold mt-2">${product.sellingPrice.toFixed(2)}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Cart Panel */}
      <div className="bg-white p-6 rounded-lg shadow flex flex-col">
        <h2 className="text-xl font-bold mb-4">Current Sale</h2>

        <div className="flex-1 overflow-y-auto space-y-2">
          {items.length === 0 ? (
            <p className="text-gray-400 text-center py-8">Cart is empty</p>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="flex-1">
                  <p className="font-medium text-sm">{item.productName}</p>
                  <p className="text-xs text-gray-500">${item.unitPrice.toFixed(2)} each</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1))}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-8 text-center">{item.quantity}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => removeItem(item.productId)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t pt-4 mt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span>Subtotal:</span>
            <span>${getSubtotal().toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Tax (10%):</span>
            <span>${getTaxAmount().toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold">
            <span>Total:</span>
            <span>${getTotal().toFixed(2)}</span>
          </div>

          <div className="pt-2">
            <label className="text-sm font-medium block mb-2">Payment Method</label>
            <select
              className="w-full border rounded p-2"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
            >
              <option value={PaymentMethod.CASH}>Cash</option>
              <option value={PaymentMethod.CARD}>Card</option>
              <option value={PaymentMethod.UPI}>UPI</option>
            </select>
          </div>

          <Button
            className="w-full mt-4"
            size="lg"
            disabled={items.length === 0 || createSaleMutation.isPending}
            onClick={() => createSaleMutation.mutate()}
          >
            {createSaleMutation.isPending ? 'Processing...' : `Charge $${getTotal().toFixed(2)}`}
          </Button>

          <Button
            variant="outline"
            className="w-full"
            onClick={clear}
            disabled={items.length === 0}
          >
            Clear Cart
          </Button>
        </div>
      </div>
    </div>
  )
}
