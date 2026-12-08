
import {
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
} from 'firebase/auth'

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { auth, db } from '../config/firebase'

// =====================================
// GOOGLE SIGN-IN PROVIDER
// =====================================

const googleProvider = new GoogleAuthProvider()

// =====================================
// CREATE CUSTOMER PROFILE IN FIRESTORE
// =====================================

const createCustomerProfile = async (
  user: {
    uid: string
    displayName: string | null
    email: string | null
  }
) => {
  const userRef = doc(db, 'users', user.uid)

  const userSnapshot = await getDoc(userRef)

  // Do not overwrite existing user information or roles.
  if (!userSnapshot.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      fullName: user.displayName || 'Customer',
      email: user.email || '',
      role: 'customer',
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }

  return user.uid
}

// =====================================
// GOOGLE SIGN-IN
// =====================================

export const signInWithGoogle = async () => {
  const result = await signInWithPopup(auth, googleProvider)

  await createCustomerProfile(result.user)

  return result.user
}

// =====================================
// REGISTER WITH EMAIL AND PASSWORD
// =====================================

export const registerWithEmail = async (
  fullName: string,
  email: string,
  password: string
) => {
  const result = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  )

  await updateProfile(result.user, {
    displayName: fullName,
  })

  await createCustomerProfile(result.user)

  return result.user
}

// =====================================
// LOGIN WITH EMAIL AND PASSWORD
// =====================================

export const loginWithEmail = async (
  email: string,
  password: string
) => {
  const result = await signInWithEmailAndPassword(
    auth,
    email,
    password
  )

  return result.user
}

// =====================================
// RESET PASSWORD
// =====================================

export const resetPassword = async (email: string) => {
  await sendPasswordResetEmail(auth, email)
}

// =====================================
// LOGOUT
// =====================================

export const logoutUser = async () => {
  await signOut(auth)
}
