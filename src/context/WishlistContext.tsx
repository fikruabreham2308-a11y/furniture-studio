
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import type { Product } from '../types'

interface WishlistContextType {
  wishlistItems: Product[]
  wishlistCount: number
  addToWishlist: (product: Product) => void
  removeFromWishlist: (productId: number) => void
  toggleWishlist: (product: Product) => void
  isInWishlist: (productId: number) => boolean
  clearWishlist: () => void
}

const WishlistContext = createContext<
  WishlistContextType | undefined
>(undefined)

const STORAGE_KEY = 'furniture-studio-wishlist'

export function WishlistProvider({
  children,
}: {
  children: ReactNode
}) {
  const [wishlistItems, setWishlistItems] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)

      return saved ? JSON.parse(saved) as Product[] : []
    } catch (error) {
      console.error('Could not load wishlist:', error)
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(wishlistItems)
      )
    } catch (error) {
      console.error('Could not save wishlist:', error)
    }
  }, [wishlistItems])

  const addToWishlist = (product: Product) => {
    setWishlistItems((current) => {
      if (current.some((item) => item.id === product.id)) {
        return current
      }

      return [...current, product]
    })
  }

  const removeFromWishlist = (productId: number) => {
    setWishlistItems((current) =>
      current.filter((item) => item.id !== productId)
    )
  }

  const toggleWishlist = (product: Product) => {
    setWishlistItems((current) => {
      const exists = current.some(
        (item) => item.id === product.id
      )

      return exists
        ? current.filter((item) => item.id !== product.id)
        : [...current, product]
    })
  }

  const isInWishlist = (productId: number) => {
    return wishlistItems.some(
      (item) => item.id === productId
    )
  }

  const clearWishlist = () => {
    setWishlistItems([])
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)

  if (!context) {
    throw new Error(
      'useWishlist must be used inside WishlistProvider'
    )
  }

  return context
}
