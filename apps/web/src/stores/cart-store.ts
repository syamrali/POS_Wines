import { create } from 'zustand'
import { PaymentMethod } from '@pos-wines/types'

interface CartItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  discountAmount: number
  totalAmount: number
}

interface CartStore {
  items: CartItem[]
  customerId?: string
  discountAmount: number
  addItem: (item: CartItem) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  setDiscount: (amount: number) => void
  setCustomer: (customerId?: string) => void
  clear: () => void
  getSubtotal: () => number
  getTaxAmount: () => number
  getTotal: () => number
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  customerId: undefined,
  discountAmount: 0,

  addItem: (item) =>
    set((state) => {
      const existingIndex = state.items.findIndex((i) => i.productId === item.productId)
      if (existingIndex >= 0) {
        const newItems = [...state.items]
        newItems[existingIndex].quantity += item.quantity
        newItems[existingIndex].totalAmount =
          newItems[existingIndex].quantity * newItems[existingIndex].unitPrice
        return { items: newItems }
      }
      return { items: [...state.items, item] }
    }),

  removeItem: (productId) =>
    set((state) => ({
      items: state.items.filter((i) => i.productId !== productId),
    })),

  updateQuantity: (productId, quantity) =>
    set((state) => ({
      items: state.items.map((i) =>
        i.productId === productId
          ? { ...i, quantity, totalAmount: quantity * i.unitPrice }
          : i
      ),
    })),

  setDiscount: (amount) => set({ discountAmount: amount }),

  setCustomer: (customerId) => set({ customerId }),

  clear: () => set({ items: [], customerId: undefined, discountAmount: 0 }),

  getSubtotal: () => {
    const state = get()
    return state.items.reduce((sum, item) => sum + item.totalAmount, 0)
  },

  getTaxAmount: () => {
    const subtotal = get().getSubtotal()
    return subtotal * 0.1 // 10% tax
  },

  getTotal: () => {
    const state = get()
    return state.getSubtotal() + state.getTaxAmount() - state.discountAmount
  },
}))
