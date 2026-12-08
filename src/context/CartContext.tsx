
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import type { Product } from '../types'

// CART ITEM TYPE
export interface CartItem {
  product: Product
  quantity: number
}

// CART CONTEXT TYPE
interface CartContextType {
  cartItems: CartItem[]
  totalItems: number
  subtotal: number

  addToCart: (product: Product, quantity?: number) => void
  removeFromCart: (productId: number) => void
  updateQuantity: (productId: number, quantity: number) => void
  clearCart: () => void
}

// CREATE CONTEXT
const CartContext = createContext<CartContextType | undefined>(
  undefined
)

// CART PROVIDER
export function CartProvider({ children }: { children: ReactNode }) {

  // LOAD CART FROM LOCAL STORAGE
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const savedCart = localStorage.getItem('furniture-studio-cart')

      return savedCart ? JSON.parse(savedCart) as CartItem[] : []
    } catch {
      return []
    }
  })

  // SAVE CART TO LOCAL STORAGE
  useEffect(() => {
    localStorage.setItem(
      'furniture-studio-cart',
      JSON.stringify(cartItems)
    )
  }, [cartItems])

  // ADD PRODUCT
  const addToCart = (product: Product, quantity = 1) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.product.id === product.id
      )

      if (existingItem) {
        return currentItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }

      return [
        ...currentItems,
        { product, quantity },
      ]
    })
  }

  // REMOVE PRODUCT
  const removeFromCart = (productId: number) => {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) => item.product.id !== productId
      )
    )
  }

  // UPDATE QUANTITY
  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      )
    )
  }

  // CLEAR CART
  const clearCart = () => {
    setCartItems([])
  }

  // TOTAL ITEMS
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // SUBTOTAL
  const subtotal = cartItems.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        subtotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

// CUSTOM CART HOOK
export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error(
      'useCart must be used inside CartProvider'
    )
  }

  return context
}
