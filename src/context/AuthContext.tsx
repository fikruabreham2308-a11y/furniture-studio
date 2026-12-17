
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import {
  onAuthStateChanged,
  type User,
} from 'firebase/auth'

import {
  doc,
  getDoc,
} from 'firebase/firestore'

import { auth, db } from '../config/firebase'

// =====================================
// USER PROFILE TYPE
// =====================================
export interface UserProfile {
  uid: string
  fullName: string
  email: string
  role: string
  status: string
  phone?: string
  createdAt?: unknown
  updatedAt?: unknown
}

// =====================================
// AUTH CONTEXT TYPE
// =====================================

interface AuthContextType {
  firebaseUser: User | null
  profile: UserProfile | null
  loading: boolean
  error: string | null
  isAuthenticated: boolean
  refreshProfile: () => Promise<void>
}

// =====================================
// CREATE AUTH CONTEXT
// =====================================

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
)

// =====================================
// FETCH USER PROFILE FROM FIRESTORE
// =====================================

const fetchUserProfile = async (
  uid: string
): Promise<UserProfile | null> => {
  const userRef = doc(db, 'users', uid)

  const userSnapshot = await getDoc(userRef)

  if (!userSnapshot.exists()) {
    return null
  }

  return {
    ...userSnapshot.data(),
    uid: userSnapshot.id,
  } as UserProfile
}

// =====================================
// AUTH PROVIDER PROPS
// =====================================

interface AuthProviderProps {
  children: ReactNode
}

// =====================================
// AUTH PROVIDER
// =====================================

export const AuthProvider = ({
  children,
}: AuthProviderProps) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)

  const [profile, setProfile] = useState<UserProfile | null>(null)

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState<string | null>(null)

  const requestId = useRef(0)

  // =====================================
  // LISTEN TO FIREBASE AUTH CHANGES
  // =====================================

  useEffect(() => {
    let active = true

    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        const currentRequest = ++requestId.current

        setFirebaseUser(user)
        setProfile(null)
        setError(null)
        setLoading(true)

        if (!user) {
          setLoading(false)
          return
        }

        try {
          const userProfile = await fetchUserProfile(user.uid)

          if (
            active &&
            currentRequest === requestId.current
          ) {
            setProfile(userProfile)
          }
        } catch (err) {
          console.error('Failed to load user profile:', err)

          if (
            active &&
            currentRequest === requestId.current
          ) {
            setError('Unable to load your account information.')
          }
        } finally {
          if (
            active &&
            currentRequest === requestId.current
          ) {
            setLoading(false)
          }
        }
      },
      (err) => {
        console.error('Firebase authentication error:', err)

        if (active) {
          setError('Authentication could not be verified.')
          setLoading(false)
        }
      }
    )

    return () => {
      active = false
      requestId.current++
      unsubscribe()
    }
  }, [])

  // =====================================
  // REFRESH FIRESTORE PROFILE
  // =====================================

  const refreshProfile = useCallback(async () => {
    if (!firebaseUser) {
      setProfile(null)
      return
    }

    try {
      setError(null)

      const userProfile = await fetchUserProfile(firebaseUser.uid)

      setProfile(userProfile)
    } catch (err) {
      console.error('Failed to refresh profile:', err)

      setError('Unable to refresh your account information.')

      throw err
    }
  }, [firebaseUser])

  // =====================================
  // CONTEXT VALUE
  // =====================================

  const value: AuthContextType = {
    firebaseUser,
    profile,
    loading,
    error,
    isAuthenticated: !!firebaseUser,
    refreshProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
// =====================================
// CUSTOM AUTH HOOK
// =====================================

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside an AuthProvider',
    )
  }

  return context
}
