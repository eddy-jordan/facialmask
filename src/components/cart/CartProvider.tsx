'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export type CartItem = {
  id: number | string
  slug: string
  name: string
  brand?: string | null
  size?: string | null
  price: number
  image?: string | null
  kind: 'skincare' | 'supplement'
  quantity: number
}

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  ready: boolean
  drawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void
  setQuantity: (id: CartItem['id'], quantity: number) => void
  removeItem: (id: CartItem['id']) => void
  clear: () => void
}

export const MAX_QTY = 20
const STORAGE_KEY = 'tfms-cart-v1'

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [ready, setReady] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Load once on mount; the cart lives in localStorage so it survives reloads
  // without needing a customer account.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) setItems(parsed)
      }
    } catch {
      // corrupt storage: start with an empty cart
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items, ready])

  // Keep carts in sync across open tabs.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return
      try {
        setItems(e.newValue ? JSON.parse(e.newValue) : [])
      } catch {
        setItems([])
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const addItem = useCallback<CartContextValue['addItem']>((item, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id)
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, ...item, quantity: Math.min(MAX_QTY, i.quantity + quantity) } : i,
        )
      }
      return [...prev, { ...item, quantity: Math.min(MAX_QTY, quantity) }]
    })
    setDrawerOpen(true)
  }, [])

  const setQuantity = useCallback<CartContextValue['setQuantity']>((id, quantity) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.id !== id)
        : prev.map((i) => (i.id === id ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i)),
    )
  }, [])

  const removeItem = useCallback((id: CartItem['id']) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      ready,
      drawerOpen,
      setDrawerOpen,
      addItem,
      setQuantity,
      removeItem,
      clear,
    }),
    [items, ready, drawerOpen, addItem, setQuantity, removeItem, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}
