
import { setGlobalOptions } from 'firebase-functions'
import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import {
  getFirestore,
  FieldValue,
} from 'firebase-admin/firestore'

initializeApp()

const adminAuth = getAuth()
const adminDb = getFirestore()

setGlobalOptions({
  maxInstances: 10,
})

const allowedAdminRoles = [
  'Admin',
  'Finance Admin',
  'Support Admin',
  'Content Admin',
]

export const createAdminAccount = onCall(
  {
    region: 'us-central1',
  },
  async (request) => {
    // =====================================
    // 1. VERIFY AUTHENTICATION
    // =====================================

    if (!request.auth) {
      throw new HttpsError(
        'unauthenticated',
        'Please log in before creating an administrator.'
      )
    }

    // =====================================
    // 2. VERIFY SUPER ADMIN PERMISSION
    // =====================================

    const superAdminRef = adminDb
      .collection('users')
      .doc(request.auth.uid)

    const superAdminSnapshot = await superAdminRef.get()

    if (!superAdminSnapshot.exists) {
      throw new HttpsError(
        'permission-denied',
        'Super Admin profile does not exist.'
      )
    }

    const superAdmin = superAdminSnapshot.data()

    if (
      superAdmin?.role !== 'superAdmin' ||
      superAdmin?.status !== 'active'
    ) {
      throw new HttpsError(
        'permission-denied',
        'Only an active Super Admin can create administrators.'
      )
    }

    // =====================================
    // 3. VALIDATE FORM INFORMATION
    // =====================================

    const name = String(request.data?.name || '').trim()
    const email = String(request.data?.email || '')
      .trim()
      .toLowerCase()

    const password = String(request.data?.password || '')
    const adminRole = String(request.data?.role || '')

    if (!name || !email || !password || !adminRole) {
      throw new HttpsError(
        'invalid-argument',
        'All administrator fields are required.'
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new HttpsError(
        'invalid-argument',
        'Please provide a valid email address.'
      )
    }

    if (password.length < 8) {
      throw new HttpsError(
        'invalid-argument',
        'Password must contain at least 8 characters.'
      )
    }

    if (!allowedAdminRoles.includes(adminRole)) {
      throw new HttpsError(
        'invalid-argument',
        'Invalid administrator role.'
      )
    }

    // =====================================
    // 4. CREATE AUTHENTICATION ACCOUNT
    // =====================================

    let createdUid: string | null = null

    try {
      const newUser = await adminAuth.createUser({
        email,
        password,
        displayName: name,
        emailVerified: false,
        disabled: false,
      })

      createdUid = newUser.uid

      // =====================================
      // 5. CREATE FIRESTORE PROFILE
      // =====================================

      await adminDb
        .collection('users')
        .doc(newUser.uid)
        .set({
          uid: newUser.uid,
          fullName: name,
          email,
          role: 'admin',
          adminRole,
          status: 'active',
          createdBy: request.auth.uid,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        })

      // =====================================
      // 6. RECORD AUDIT LOG
      // =====================================

      try {
        await adminDb.collection('auditLogs').add({
          actorId: request.auth.uid,
          actor: superAdmin.fullName || superAdmin.email,
          action: 'Created administrator account',
          target: email,
          status: 'Success',
          createdAt: FieldValue.serverTimestamp(),
        })
      } catch (auditError) {
        // Account creation remains successful if audit logging fails.
        console.error('Audit log creation failed:', auditError)
      }

      // =====================================
      // 7. RETURN SUCCESS
      // =====================================

      return {
        success: true,
        uid: newUser.uid,
        email,
        message: 'Administrator account created successfully.',
      }
    } catch (error) {
      console.error('Administrator creation failed:', error)

      // Roll back Auth account if Firestore profile creation failed.
      if (createdUid) {
        await adminAuth.deleteUser(createdUid).catch((rollbackError) => {
          console.error('Account rollback failed:', rollbackError)
        })
      }

      if (error instanceof HttpsError) {
        throw error
      }

      const errorCode = (
        error as { code?: string }
      )?.code

      if (errorCode === 'auth/email-already-exists') {
        throw new HttpsError(
          'already-exists',
          'An account with this email address already exists.'
        )
      }

      throw new HttpsError(
        'internal',
        'Unable to create administrator account. Please try again.'
      )
    }
  }
)
